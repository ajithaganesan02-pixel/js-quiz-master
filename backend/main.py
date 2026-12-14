"""FastAPI entrypoint serving the Quiz Master API and static frontend."""

from __future__ import annotations

import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from backend import service
from backend.config import BASE_DIR, get_db_path, get_logger
from backend.database import get_connection, init_db
from backend.schemas import (
    AttemptCreateRequest,
    AttemptHistoryItem,
    HealthResponse,
    LearnerSummary,
    ProgressResponse,
    SaveCodeRequest,
)

logger = get_logger("quiz_master.api")


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Initialize SQLite schema on server startup."""
    db_path = init_db()
    logger.info("Quiz Master backend ready (db=%s)", db_path)
    yield


app = FastAPI(
    title="Quiz Master Python Backend",
    description="FastAPI + SQLite backend for Beginner JavaScript Quiz Master",
    version="1.0.0",
    lifespan=lifespan,
)

_extra_origins = [
    origin.strip()
    for origin in os.environ.get("QUIZ_MASTER_CORS_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:8000",
        "http://localhost:8000",
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        *_extra_origins,
    ],
    allow_origin_regex=r"^https://[a-zA-Z0-9-]+\.github\.io$",
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    _request: Request, exc: RequestValidationError
) -> JSONResponse:
    """Return consistent JSON payload for Pydantic validation failures."""
    logger.warning("Validation error: %s", exc.errors())
    return JSONResponse(
        status_code=422,
        content={"detail": "Invalid request payload", "errors": exc.errors()},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    """Centralized error handler avoiding raw tracebacks in API responses."""
    logger.exception("Unhandled server error: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error while processing quiz request."},
    )


@app.get("/api/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    """Verify API and SQLite database connectivity."""
    db_path = get_db_path()
    with get_connection(db_path) as conn:
        conn.execute("SELECT 1").fetchone()
    return HealthResponse(
        status="ok",
        service="quiz-master-python-backend",
        database=db_path.name,
    )


@app.get("/api/learners", response_model=list[LearnerSummary])
def get_learners() -> list[LearnerSummary]:
    """List all learner profiles stored in SQLite."""
    with get_connection() as conn:
        return service.list_learners(conn)


@app.get("/api/progress/{username}", response_model=ProgressResponse)
def get_progress(username: str) -> ProgressResponse:
    """Load or create a learner's saved progress from SQLite."""
    with get_connection() as conn:
        return service.get_learner_progress(conn, username)


@app.post("/api/progress/{username}/attempts", response_model=ProgressResponse)
def post_attempt(username: str, payload: AttemptCreateRequest) -> ProgressResponse:
    """Record a submitted quiz answer and return updated progress."""
    with get_connection() as conn:
        result = service.record_attempt(conn, username, payload)
        logger.info(
            "Recorded attempt learner=%s question=%s correct=%s streak=%s",
            result.username,
            payload.question_id,
            payload.is_correct,
            result.streak,
        )
        return result


@app.put("/api/progress/{username}/code")
def put_code_draft(username: str, payload: SaveCodeRequest) -> dict[str, str]:
    """Persist code editor draft for a learner."""
    with get_connection() as conn:
        return service.save_code_draft(conn, username, payload.question_id, payload.code)


@app.delete("/api/progress/{username}", response_model=ProgressResponse)
def delete_progress(username: str) -> ProgressResponse:
    """Reset all progress for a learner."""
    with get_connection() as conn:
        logger.info("Reset progress requested for learner=%s", username)
        return service.reset_learner_progress(conn, username)


@app.get("/api/progress/{username}/history", response_model=list[AttemptHistoryItem])
def get_history(
    username: str,
    topic_id: str | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
) -> list[AttemptHistoryItem]:
    """Fetch recent attempt history for a learner."""
    with get_connection() as conn:
        learner = service.get_or_create_learner(conn, username)
        return service.fetch_attempt_history(
            conn, int(learner["id"]), topic_id=topic_id, limit=limit
        )


# Mount static frontend at root (registered after /api/* routes)
app.mount("/", StaticFiles(directory=str(BASE_DIR), html=True), name="frontend")
