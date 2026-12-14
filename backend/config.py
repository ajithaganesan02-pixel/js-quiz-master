"""Configuration and structured logging for the Quiz Master Python backend."""

from __future__ import annotations

import logging
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = BACKEND_DIR / "quiz_master.db"


def get_db_path() -> Path:
    """Return configured SQLite database file path."""
    raw = os.environ.get("QUIZ_MASTER_DB_PATH", "").strip()
    if raw:
        return Path(raw)
    return DEFAULT_DB_PATH


def get_logger(name: str = "quiz_master") -> logging.Logger:
    """Configure and return a structured logger."""
    logger = logging.getLogger(name)
    if not logger.handlers:
        handler = logging.StreamHandler()
        formatter = logging.Formatter("%(asctime)s | %(levelname)s | %(name)s | %(message)s")
        handler.setFormatter(formatter)
        logger.addHandler(handler)
    logger.setLevel(logging.INFO)
    return logger
