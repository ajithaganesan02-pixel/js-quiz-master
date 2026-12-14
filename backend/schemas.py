"""Pydantic v2 request and response schemas for Quiz Master."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, field_validator


class AttemptCreateRequest(BaseModel):
    """Payload recorded whenever a learner submits an answer."""

    question_id: str = Field(..., min_length=1, max_length=64)
    topic_id: str = Field(..., min_length=1, max_length=64)
    question_type: Literal["predict", "find-error", "fill-blank", "write-code", "explain"]
    is_correct: bool
    user_answer: str = Field(default="", max_length=10000)
    feedback_reason: str = Field(default="", max_length=1000)

    @field_validator("question_id", "topic_id")
    @classmethod
    def strip_non_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Identifier must not be blank")
        return cleaned


class SaveCodeRequest(BaseModel):
    """Payload for persisting a learner's code draft."""

    question_id: str = Field(..., min_length=1, max_length=64)
    code: str = Field(default="", max_length=20000)

    @field_validator("question_id")
    @classmethod
    def strip_question_id(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("question_id must not be blank")
        return cleaned


class AttemptHistoryItem(BaseModel):
    """Single attempt record returned to the UI."""

    id: int
    question_id: str
    topic_id: str
    question_type: str
    is_correct: bool
    user_answer: str
    feedback_reason: str
    created_at: str


class LearnerStats(BaseModel):
    """Aggregated attempt statistics for a learner."""

    total_attempts: int
    correct_attempts: int
    accuracy_pct: int


class ProgressResponse(BaseModel):
    """Complete progress snapshot synced with the frontend."""

    username: str
    streak: int
    mastered: dict[str, bool]
    wrong: dict[str, bool]
    saved_code: dict[str, str]
    stats: LearnerStats
    recent_attempts: list[AttemptHistoryItem]


class LearnerSummary(BaseModel):
    """Summary entry for switching learner profiles."""

    username: str
    streak: int
    mastered_count: int
    updated_at: str


class HealthResponse(BaseModel):
    """Backend health check payload."""

    status: str
    service: str
    database: str
