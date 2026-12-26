from pathlib import Path
from unittest.mock import Mock

from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from tests.conftest import make_sine


WORDS = [
    {"word": "Hello", "start": 0.1, "end": 0.4, "probability": 0.92},
    {"word": "there", "start": 0.45, "end": 0.8, "probability": 0.88},
    {"word": "friend", "start": 0.85, "end": 1.1, "probability": 0.9},
]


def build_client(transcriber=None, max_duration_seconds=60):
    settings = Settings(
        allowed_origins=("http://localhost:5173",),
        max_upload_mb=10,
        max_duration_seconds=max_duration_seconds,
        whisper_model="base",
    )
    mocked_transcriber = transcriber or Mock(return_value=("Hello there friend.", WORDS))
    app = create_app(
        settings=settings,
        model_loader=lambda _: object(),
        transcriber=mocked_transcriber,
    )
    return TestClient(app), mocked_transcriber


def post_audio(client, audio_path: Path, filename: str | None = None):
    with audio_path.open("rb") as audio_file:
        return client.post(
            "/analyze",
            files={
                "audio": (
                    filename or audio_path.name,
                    audio_file,
                    "application/octet-stream",
                )
            },
        )


def test_health_reports_loaded_model():
    client, _ = build_client()
    with client:
        response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "model_loaded": True}


def test_valid_audio_returns_analysis_shape(tmp_path, ffmpeg_binary):
    audio_path = make_sine(tmp_path / "tone.wav", 2, ffmpeg_binary)
    client, transcriber = build_client()
    with client:
        response = post_audio(client, audio_path)

    assert response.status_code == 200
    result = response.json()
    assert set(result) == {
        "transcript",
        "duration_seconds",
        "word_count",
        "wpm",
        "fillers",
        "pauses",
        "clarity_score",
        "repeated_words",
        "feedback",
        "processing_ms",
    }
    assert result["transcript"] == "Hello there friend."
    assert result["word_count"] == 3
    assert result["clarity_score"] == 90
    assert 3 <= len(result["feedback"]) <= 5
    transcriber.assert_called_once()


def test_wrong_extension_is_rejected(tmp_path):
    audio_path = tmp_path / "notes.txt"
    audio_path.write_text("not audio")
    client, transcriber = build_client()
    with client:
        response = post_audio(client, audio_path)

    assert response.status_code == 415
    assert response.json()["error"]["code"] == "unsupported_type"
    transcriber.assert_not_called()


def test_oversize_upload_is_rejected_while_reading(tmp_path):
    audio_path = tmp_path / "large.wav"
    audio_path.write_bytes(b"x" * (10 * 1024 * 1024 + 1))
    client, transcriber = build_client()
    with client:
        response = post_audio(client, audio_path)

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"
    transcriber.assert_not_called()


def test_empty_and_corrupt_uploads_are_rejected(tmp_path):
    client, transcriber = build_client()
    empty_path = tmp_path / "empty.wav"
    corrupt_path = tmp_path / "broken.wav"
    empty_path.write_bytes(b"")
    corrupt_path.write_bytes(b"not a wav file")

    with client:
        empty_response = post_audio(client, empty_path)
        corrupt_response = post_audio(client, corrupt_path)

    assert empty_response.status_code == 422
    assert empty_response.json()["error"]["code"] == "unreadable_audio"
    assert corrupt_response.status_code == 422
    assert corrupt_response.json()["error"]["code"] == "unreadable_audio"
    transcriber.assert_not_called()


def test_too_long_audio_is_rejected_after_conversion(tmp_path, ffmpeg_binary):
    audio_path = make_sine(tmp_path / "long.wav", 1.5, ffmpeg_binary)
    client, transcriber = build_client(max_duration_seconds=1)
    with client:
        response = post_audio(client, audio_path)

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "too_long"
    transcriber.assert_not_called()


def test_too_short_audio_is_rejected(tmp_path, ffmpeg_binary):
    audio_path = make_sine(tmp_path / "short.wav", 0.5, ffmpeg_binary)
    client, transcriber = build_client()
    with client:
        response = post_audio(client, audio_path)

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "too_short"
    transcriber.assert_not_called()


def test_two_minute_audio_is_accepted_with_three_minute_limit(tmp_path, ffmpeg_binary):
    audio_path = make_sine(tmp_path / "two-minutes.wav", 120, ffmpeg_binary)
    client, _ = build_client(max_duration_seconds=180)
    with client:
        response = post_audio(client, audio_path)

    assert response.status_code == 200
    assert response.json()["duration_seconds"] == 120


def test_no_speech_is_reported(tmp_path, ffmpeg_binary):
    audio_path = make_sine(tmp_path / "tone.wav", 2, ffmpeg_binary)
    client, _ = build_client(transcriber=Mock(return_value=("", [])))
    with client:
        response = post_audio(client, audio_path)

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "no_speech_detected"


def test_rate_limit_returns_documented_error(tmp_path, ffmpeg_binary):
    audio_path = make_sine(tmp_path / "tone.wav", 1, ffmpeg_binary)
    client, _ = build_client()
    with client:
        responses = [post_audio(client, audio_path) for _ in range(11)]

    assert [response.status_code for response in responses].count(429) == 1
    limited = next(response for response in responses if response.status_code == 429)
    assert limited.json()["error"]["code"] == "rate_limited"
