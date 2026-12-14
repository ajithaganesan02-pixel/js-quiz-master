"""SQLite persistence layer for Quiz Master."""

from __future__ import annotations

import sqlite3
import threading
from collections.abc import Generator
from contextlib import contextmanager
from pathlib import Path

from backend.config import get_db_path

_INIT_LOCK = threading.Lock()
_INITIALIZED_DBS: set[str] = set()

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS learners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    streak INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS question_progress (
    learner_id INTEGER NOT NULL,
    question_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unattempted',
    attempts INTEGER NOT NULL DEFAULT 0,
    saved_code TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (learner_id, question_id),
    FOREIGN KEY (learner_id) REFERENCES learners(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS attempt_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    learner_id INTEGER NOT NULL,
    question_id TEXT NOT NULL,
    topic_id TEXT NOT NULL,
    question_type TEXT NOT NULL,
    is_correct INTEGER NOT NULL,
    user_answer TEXT NOT NULL DEFAULT '',
    feedback_reason TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (learner_id) REFERENCES learners(id) ON DELETE CASCADE
);
"""


def init_db(db_path: Path | None = None) -> Path:
    """Create SQLite tables if they do not exist."""
    target = (db_path or get_db_path()).resolve()
    key = str(target)
    with _INIT_LOCK:
        if key not in _INITIALIZED_DBS or not target.exists():
            target.parent.mkdir(parents=True, exist_ok=True)
            with sqlite3.connect(target, timeout=30.0) as conn:
                conn.execute("PRAGMA foreign_keys = ON;")
                conn.execute("PRAGMA journal_mode = WAL;")
                conn.execute("PRAGMA busy_timeout = 10000;")
                conn.executescript(SCHEMA_SQL)
                conn.commit()
            _INITIALIZED_DBS.add(key)
    return target


@contextmanager
def get_connection(db_path: Path | None = None) -> Generator[sqlite3.Connection, None, None]:
    """Yield a SQLite connection configured with row_factory and foreign keys."""
    target = init_db(db_path)
    conn = sqlite3.connect(target, timeout=30.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA busy_timeout = 10000;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
