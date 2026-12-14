"""Business logic for learner progress, code drafts, and attempt history."""

from __future__ import annotations

import re
import sqlite3

from fastapi import HTTPException, status

from backend.schemas import (
    AttemptCreateRequest,
    AttemptHistoryItem,
    LearnerStats,
    LearnerSummary,
    ProgressResponse,
)

USERNAME_PATTERN = re.compile(r"^[a-zA-Z0-9_-]{1,40}$")


def normalize_username(raw_username: str) -> str:
    """Validate and normalize a learner profile name."""
    cleaned = raw_username.strip().lower()
    if not USERNAME_PATTERN.match(cleaned):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=(
                "Username must be 1-40 characters using only letters, numbers, "
                "hyphens, or underscores."
            ),
        )
    return cleaned


def get_or_create_learner(conn: sqlite3.Connection, raw_username: str) -> sqlite3.Row:
    """Fetch a learner row or create one if it does not exist yet."""
    username = normalize_username(raw_username)
    row = conn.execute(
        "SELECT id, username, streak, created_at, updated_at FROM learners WHERE username = ?",
        (username,),
    ).fetchone()
    if row is not None:
        return row

    cursor = conn.execute(
        "INSERT INTO learners (username, streak) VALUES (?, 0)",
        (username,),
    )
    created = conn.execute(
        "SELECT id, username, streak, created_at, updated_at FROM learners WHERE id = ?",
        (cursor.lastrowid,),
    ).fetchone()
    assert created is not None
    return created


def fetch_attempt_history(
    conn: sqlite3.Connection,
    learner_id: int,
    topic_id: str | None = None,
    limit: int = 25,
) -> list[AttemptHistoryItem]:
    """Return recent attempt history rows ordered newest-first."""
    safe_limit = max(1, min(limit, 200))
    if topic_id:
        rows = conn.execute(
            """
            SELECT id, question_id, topic_id, question_type, is_correct,
                   user_answer, feedback_reason, created_at
            FROM attempt_history
            WHERE learner_id = ? AND topic_id = ?
            ORDER BY id DESC
            LIMIT ?
            """,
            (learner_id, topic_id.strip(), safe_limit),
        ).fetchall()
    else:
        rows = conn.execute(
            """
            SELECT id, question_id, topic_id, question_type, is_correct,
                   user_answer, feedback_reason, created_at
            FROM attempt_history
            WHERE learner_id = ?
            ORDER BY id DESC
            LIMIT ?
            """,
            (learner_id, safe_limit),
        ).fetchall()

    return [
        AttemptHistoryItem(
            id=int(row["id"]),
            question_id=str(row["question_id"]),
            topic_id=str(row["topic_id"]),
            question_type=str(row["question_type"]),
            is_correct=bool(row["is_correct"]),
            user_answer=str(row["user_answer"]),
            feedback_reason=str(row["feedback_reason"]),
            created_at=str(row["created_at"]),
        )
        for row in rows
    ]


def get_learner_progress(conn: sqlite3.Connection, raw_username: str) -> ProgressResponse:
    """Build full progress response for a learner."""
    learner = get_or_create_learner(conn, raw_username)
    learner_id = int(learner["id"])

    progress_rows = conn.execute(
        """
        SELECT question_id, status, saved_code
        FROM question_progress
        WHERE learner_id = ?
        """,
        (learner_id,),
    ).fetchall()

    mastered: dict[str, bool] = {}
    wrong: dict[str, bool] = {}
    saved_code: dict[str, str] = {}

    for row in progress_rows:
        qid = str(row["question_id"])
        q_status = str(row["status"])
        code = str(row["saved_code"])
        if q_status == "mastered":
            mastered[qid] = True
        elif q_status == "wrong":
            wrong[qid] = True
        if code:
            saved_code[qid] = code

    agg = conn.execute(
        """
        SELECT COUNT(*) AS total_attempts,
               COALESCE(SUM(is_correct), 0) AS correct_attempts
        FROM attempt_history
        WHERE learner_id = ?
        """,
        (learner_id,),
    ).fetchone()

    total_attempts = int(agg["total_attempts"]) if agg else 0
    correct_attempts = int(agg["correct_attempts"]) if agg else 0
    accuracy_pct = round((correct_attempts / total_attempts) * 100) if total_attempts > 0 else 0

    recent_attempts = fetch_attempt_history(conn, learner_id, limit=20)

    return ProgressResponse(
        username=str(learner["username"]),
        streak=int(learner["streak"]),
        mastered=mastered,
        wrong=wrong,
        saved_code=saved_code,
        stats=LearnerStats(
            total_attempts=total_attempts,
            correct_attempts=correct_attempts,
            accuracy_pct=accuracy_pct,
        ),
        recent_attempts=recent_attempts,
    )


def record_attempt(
    conn: sqlite3.Connection, raw_username: str, payload: AttemptCreateRequest
) -> ProgressResponse:
    """Persist a submitted quiz attempt and update mastery + streak."""
    learner = get_or_create_learner(conn, raw_username)
    learner_id = int(learner["id"])
    new_streak = int(learner["streak"]) + 1 if payload.is_correct else 0
    new_status = "mastered" if payload.is_correct else "wrong"

    conn.execute(
        "UPDATE learners SET streak = ?, updated_at = datetime('now') WHERE id = ?",
        (new_streak, learner_id),
    )

    existing = conn.execute(
        "SELECT attempts, saved_code FROM question_progress WHERE learner_id = ? AND question_id = ?",
        (learner_id, payload.question_id),
    ).fetchone()

    saved_code = existing["saved_code"] if existing else ""
    if payload.question_type in ("find-error", "write-code") and payload.user_answer:
        saved_code = payload.user_answer

    if existing is None:
        conn.execute(
            """
            INSERT INTO question_progress (learner_id, question_id, status, attempts, saved_code)
            VALUES (?, ?, ?, 1, ?)
            """,
            (learner_id, payload.question_id, new_status, saved_code),
        )
    else:
        conn.execute(
            """
            UPDATE question_progress
            SET status = ?, attempts = attempts + 1, saved_code = ?, updated_at = datetime('now')
            WHERE learner_id = ? AND question_id = ?
            """,
            (new_status, saved_code, learner_id, payload.question_id),
        )

    conn.execute(
        """
        INSERT INTO attempt_history (
            learner_id, question_id, topic_id, question_type,
            is_correct, user_answer, feedback_reason
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            learner_id,
            payload.question_id,
            payload.topic_id,
            payload.question_type,
            1 if payload.is_correct else 0,
            payload.user_answer,
            payload.feedback_reason,
        ),
    )

    return get_learner_progress(conn, str(learner["username"]))


def save_code_draft(
    conn: sqlite3.Connection, raw_username: str, question_id: str, code: str
) -> dict[str, str]:
    """Save or update a learner's code draft for a question."""
    learner = get_or_create_learner(conn, raw_username)
    learner_id = int(learner["id"])

    existing = conn.execute(
        "SELECT status FROM question_progress WHERE learner_id = ? AND question_id = ?",
        (learner_id, question_id),
    ).fetchone()

    if existing is None:
        conn.execute(
            """
            INSERT INTO question_progress (learner_id, question_id, status, attempts, saved_code)
            VALUES (?, ?, 'unattempted', 0, ?)
            """,
            (learner_id, question_id, code),
        )
    else:
        conn.execute(
            """
            UPDATE question_progress
            SET saved_code = ?, updated_at = datetime('now')
            WHERE learner_id = ? AND question_id = ?
            """,
            (code, learner_id, question_id),
        )

    return {"status": "saved", "question_id": question_id}


def reset_learner_progress(conn: sqlite3.Connection, raw_username: str) -> ProgressResponse:
    """Clear all saved progress, streak, and attempt history for a learner."""
    learner = get_or_create_learner(conn, raw_username)
    learner_id = int(learner["id"])

    conn.execute("DELETE FROM question_progress WHERE learner_id = ?", (learner_id,))
    conn.execute("DELETE FROM attempt_history WHERE learner_id = ?", (learner_id,))
    conn.execute(
        "UPDATE learners SET streak = 0, updated_at = datetime('now') WHERE id = ?",
        (learner_id,),
    )
    return get_learner_progress(conn, str(learner["username"]))


def list_learners(conn: sqlite3.Connection) -> list[LearnerSummary]:
    """Return all known learner profiles with mastery counts."""
    rows = conn.execute(
        """
        SELECT l.username,
               l.streak,
               l.updated_at,
               COALESCE(SUM(CASE WHEN qp.status = 'mastered' THEN 1 ELSE 0 END), 0) AS mastered_count
        FROM learners l
        LEFT JOIN question_progress qp ON qp.learner_id = l.id
        GROUP BY l.id
        ORDER BY l.updated_at DESC, l.id DESC
        """
    ).fetchall()

    return [
        LearnerSummary(
            username=str(row["username"]),
            streak=int(row["streak"]),
            mastered_count=int(row["mastered_count"]),
            updated_at=str(row["updated_at"]),
        )
        for row in rows
    ]
