"""Automated API and SQLite persistence tests for the Quiz Master Python backend."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

QUIZ_MASTER_ROOT = Path(__file__).resolve().parents[2]
if str(QUIZ_MASTER_ROOT) not in sys.path:
    sys.path.insert(0, str(QUIZ_MASTER_ROOT))

from backend.main import app  # noqa: E402


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    """Provide a FastAPI TestClient backed by an isolated temporary SQLite database."""
    db_file = tmp_path / "test_quiz_master.db"
    monkeypatch.setenv("QUIZ_MASTER_DB_PATH", str(db_file))
    with TestClient(app) as test_client:
        yield test_client


def test_health_and_static_frontend(client: TestClient) -> None:
    health = client.get("/api/health")
    assert health.status_code == 200
    body = health.json()
    assert body["status"] == "ok"
    assert body["database"] == "test_quiz_master.db"

    home = client.get("/")
    assert home.status_code == 200
    assert "Quiz Master" in home.text


def test_learner_progress_and_attempt_lifecycle(client: TestClient) -> None:
    initial = client.get("/api/progress/Sugan")
    assert initial.status_code == 200
    data = initial.json()
    assert data["username"] == "sugan"
    assert data["streak"] == 0
    assert data["mastered"] == {}

    # 1. Correct attempt
    res1 = client.post(
        "/api/progress/sugan/attempts",
        json={
            "question_id": "t1-predict",
            "topic_id": "what-is-js",
            "question_type": "predict",
            "is_correct": True,
            "user_answer": "Step 1\nStep 2\n15",
            "feedback_reason": "",
        },
    )
    assert res1.status_code == 200
    d1 = res1.json()
    assert d1["streak"] == 1
    assert d1["mastered"] == {"t1-predict": True}
    assert d1["stats"] == {
        "total_attempts": 1,
        "correct_attempts": 1,
        "accuracy_pct": 100,
    }

    # 2. Wrong attempt resets streak and marks wrong
    res2 = client.post(
        "/api/progress/sugan/attempts",
        json={
            "question_id": "t1-find-error",
            "topic_id": "what-is-js",
            "question_type": "find-error",
            "is_correct": False,
            "user_answer": "console.log(Hello);",
            "feedback_reason": "SyntaxError",
        },
    )
    assert res2.status_code == 200
    d2 = res2.json()
    assert d2["streak"] == 0
    assert d2["wrong"] == {"t1-find-error": True}
    assert d2["saved_code"]["t1-find-error"] == "console.log(Hello);"
    assert d2["stats"]["accuracy_pct"] == 50

    # 3. Retry same question and get it right -> moves to mastered
    res3 = client.post(
        "/api/progress/sugan/attempts",
        json={
            "question_id": "t1-find-error",
            "topic_id": "what-is-js",
            "question_type": "find-error",
            "is_correct": True,
            "user_answer": 'console.log("Hello Developer!");',
            "feedback_reason": "",
        },
    )
    assert res3.status_code == 200
    d3 = res3.json()
    assert d3["streak"] == 1
    assert d3["wrong"] == {}
    assert d3["mastered"] == {"t1-predict": True, "t1-find-error": True}


def test_code_draft_history_learners_and_reset(client: TestClient) -> None:
    put_res = client.put(
        "/api/progress/abi/code",
        json={
            "question_id": "t1-write-code",
            "code": 'console.log("I am learning JavaScript");',
        },
    )
    assert put_res.status_code == 200
    assert put_res.json()["status"] == "saved"

    progress = client.get("/api/progress/abi").json()
    assert progress["saved_code"]["t1-write-code"].startswith("console.log")

    client.post(
        "/api/progress/abi/attempts",
        json={
            "question_id": "t1-write-code",
            "topic_id": "what-is-js",
            "question_type": "write-code",
            "is_correct": True,
            "user_answer": 'console.log("I am learning JavaScript");\nconsole.log(100);',
        },
    )

    history = client.get("/api/progress/abi/history?topic_id=what-is-js").json()
    assert len(history) == 1
    assert history[0]["question_id"] == "t1-write-code"

    learners = client.get("/api/learners").json()
    assert any(item["username"] == "abi" and item["mastered_count"] == 1 for item in learners)

    reset_res = client.delete("/api/progress/abi")
    assert reset_res.status_code == 200
    reset_data = reset_res.json()
    assert reset_data["mastered"] == {}
    assert reset_data["saved_code"] == {}
    assert reset_data["stats"]["total_attempts"] == 0


def test_validation_rejects_bad_inputs(client: TestClient) -> None:
    bad_user = client.get("/api/progress/invalid%20user!")
    assert bad_user.status_code == 422

    bad_payload = client.post(
        "/api/progress/learner/attempts",
        json={
            "question_id": "t1-predict",
            "topic_id": "what-is-js",
            "question_type": "unknown-type",
            "is_correct": True,
        },
    )
    assert bad_payload.status_code == 422
    assert bad_payload.json()["detail"] == "Invalid request payload"
