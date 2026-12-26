from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Fillers(StrictModel):
    total: int
    per_minute: float
    breakdown: dict[str, int]


class Pauses(StrictModel):
    count: int
    total_seconds: float
    longest_seconds: float


class RepeatedWord(StrictModel):
    word: str
    count: int


class Feedback(StrictModel):
    type: Literal["positive", "improve"]
    message: str


class AnalysisResponse(StrictModel):
    transcript: str
    duration_seconds: float
    word_count: int
    wpm: int
    fillers: Fillers
    pauses: Pauses
    clarity_score: int
    repeated_words: list[RepeatedWord]
    feedback: list[Feedback] = Field(min_length=3, max_length=5)
    processing_ms: int


class ErrorBody(StrictModel):
    code: str
    message: str


class ErrorResponse(StrictModel):
    error: ErrorBody
