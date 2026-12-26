import asyncio
import logging
import tempfile
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Callable
from uuid import uuid4

from fastapi import FastAPI, File, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from starlette.exceptions import HTTPException as StarletteHTTPException

from .audio import (
    ALLOWED_EXTENSIONS,
    AudioError,
    audio_suffix,
    convert_to_wav,
    copy_upload,
    probe_duration,
    validate_audio_stream,
)
from .config import Settings
from .feedback import generate_feedback
from .metrics import compute_metrics
from .schemas import AnalysisResponse
from .transcribe import load_whisper_model, transcribe_file


logger = logging.getLogger("voicerise.api")
MAX_REQUESTS_PER_MINUTE = "10/minute"


class ApiError(Exception):
    def __init__(self, status_code: int, code: str, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message


def _error_payload(code: str, message: str) -> dict[str, dict[str, str]]:
    return {"error": {"code": code, "message": message}}


def create_app(
    settings: Settings | None = None,
    model_loader: Callable[[str], Any] = load_whisper_model,
    transcriber: Callable[[str | Path, Any], tuple[str, list[dict[str, Any]]]] = transcribe_file,
) -> FastAPI:
    config = settings or Settings.from_env()

    @asynccontextmanager
    async def lifespan(application: FastAPI):
        application.state.whisper_model = await run_in_threadpool(
            model_loader,
            config.whisper_model,
        )
        application.state.transcription_semaphore = asyncio.Semaphore(1)
        yield

    application = FastAPI(
        title="VoiCeRise Speech Analysis API",
        version="1.0.0",
        lifespan=lifespan,
    )
    limiter = Limiter(key_func=get_remote_address, default_limits=[])
    application.state.limiter = limiter
    application.state.settings = config
    application.add_middleware(
        CORSMiddleware,
        allow_origins=list(config.allowed_origins),
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )

    @application.exception_handler(ApiError)
    async def api_error_handler(_: Request, error: ApiError) -> JSONResponse:
        return JSONResponse(
            status_code=error.status_code,
            content=_error_payload(error.code, error.message),
        )

    @application.exception_handler(RateLimitExceeded)
    async def rate_limit_handler(_: Request, __: RateLimitExceeded) -> JSONResponse:
        return JSONResponse(
            status_code=429,
            content=_error_payload("rate_limited", "Too many analysis requests. Try again in a minute."),
        )

    @application.exception_handler(RequestValidationError)
    async def request_validation_handler(_: Request, __: RequestValidationError) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content=_error_payload("unreadable_audio", "Upload an audio file in the 'audio' field."),
        )

    @application.exception_handler(StarletteHTTPException)
    async def http_error_handler(_: Request, error: StarletteHTTPException) -> JSONResponse:
        code = "unreadable_audio" if error.status_code == 422 else "invalid_request"
        message = "Upload an audio file in the 'audio' field." if error.status_code == 422 else "The request could not be completed."
        return JSONResponse(
            status_code=error.status_code,
            content=_error_payload(code, message),
        )

    @application.exception_handler(Exception)
    async def unexpected_error_handler(request: Request, _: Exception) -> JSONResponse:
        request_id = getattr(request.state, "request_id", "unknown")
        logger.error("request_id=%s internal_error", request_id)
        return JSONResponse(
            status_code=500,
            content=_error_payload("internal_error", "Something went wrong. Please try again."),
        )

    @application.get("/health")
    async def health() -> dict[str, Any]:
        return {
            "status": "ok",
            "model_loaded": getattr(application.state, "whisper_model", None) is not None,
        }

    @application.post("/analyze", response_model=AnalysisResponse)
    @limiter.limit(MAX_REQUESTS_PER_MINUTE)
    async def analyze(request: Request, audio: UploadFile = File(...)) -> AnalysisResponse:
        request_id = uuid4().hex
        request.state.request_id = request_id
        started_at = time.perf_counter()
        file_size = 0
        duration_seconds: float | None = None
        temporary_directory: tempfile.TemporaryDirectory[str] | None = None

        try:
            suffix = audio_suffix(audio.filename)
            if suffix not in ALLOWED_EXTENSIONS:
                raise ApiError(
                    415,
                    "unsupported_type",
                    "Use an MP3, WAV, M4A, WebM, or OGG audio file.",
                )

            temporary_directory = tempfile.TemporaryDirectory(prefix="voicerise-")
            work_directory = Path(temporary_directory.name)
            source_path = work_directory / f"{uuid4().hex}{suffix}"
            wav_path = work_directory / f"{uuid4().hex}.wav"
            max_bytes = config.max_upload_mb * 1024 * 1024

            try:
                file_size = await copy_upload(audio, source_path, max_bytes)
            except AudioError as error:
                file_size = error.size_bytes or file_size
                raise ApiError(error.status_code, error.code, error.message) from error

            if file_size == 0:
                raise ApiError(422, "unreadable_audio", "The uploaded audio file is empty.")

            await run_in_threadpool(validate_audio_stream, source_path)
            await run_in_threadpool(
                convert_to_wav,
                source_path,
                wav_path,
                config.max_duration_seconds,
            )
            duration_seconds = await run_in_threadpool(probe_duration, wav_path)

            if duration_seconds < 1:
                raise ApiError(422, "too_short", "Audio must be at least 1 second long.")
            if duration_seconds > config.max_duration_seconds:
                raise ApiError(
                    413,
                    "too_long",
                    f"Audio must be no longer than {config.max_duration_seconds} seconds.",
                )

            async with application.state.transcription_semaphore:
                transcript, words = await run_in_threadpool(
                    transcriber,
                    wav_path,
                    application.state.whisper_model,
                )

            if not transcript.strip() or not words:
                raise ApiError(422, "no_speech_detected", "No speech was detected in the audio.")

            metrics = compute_metrics(transcript, words, duration_seconds)
            return AnalysisResponse(
                transcript=metrics["transcript"],
                duration_seconds=round(duration_seconds, 3),
                word_count=metrics["word_count"],
                wpm=metrics["wpm"],
                fillers=metrics["fillers"],
                pauses=metrics["pauses"],
                clarity_score=metrics["clarity_score"],
                repeated_words=metrics["repeated_words"],
                feedback=generate_feedback(metrics),
                processing_ms=round((time.perf_counter() - started_at) * 1000),
            )
        except ApiError:
            raise
        except AudioError as error:
            file_size = error.size_bytes or file_size
            raise ApiError(error.status_code, error.code, error.message) from error
        except Exception as error:
            logger.error("request_id=%s internal_error", request_id)
            raise ApiError(500, "internal_error", "Something went wrong. Please try again.") from error
        finally:
            try:
                if temporary_directory is not None:
                    temporary_directory.cleanup()
            finally:
                await audio.close()
                processing_ms = round((time.perf_counter() - started_at) * 1000)
                logger.info(
                    "request_id=%s duration_seconds=%s size_bytes=%s processing_ms=%s",
                    request_id,
                    duration_seconds,
                    file_size,
                    processing_ms,
                )

    return application


app = create_app()
