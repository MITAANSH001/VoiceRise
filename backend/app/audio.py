import json
import math
import shutil
import subprocess
from pathlib import Path, PurePosixPath

from fastapi import UploadFile


ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".webm", ".ogg"}
CHUNK_SIZE = 64 * 1024


class AudioError(Exception):
    def __init__(
        self,
        code: str,
        message: str,
        status_code: int = 422,
        size_bytes: int | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.size_bytes = size_bytes


def audio_suffix(filename: str | None) -> str:
    normalized = (filename or "").replace("\\", "/")
    return PurePosixPath(normalized).suffix.lower()


async def copy_upload(upload: UploadFile, destination: Path, max_bytes: int) -> int:
    size_bytes = 0
    with destination.open("wb") as target:
        while True:
            remaining = max_bytes + 1 - size_bytes
            chunk = await upload.read(min(CHUNK_SIZE, remaining))
            if not chunk:
                break
            size_bytes += len(chunk)
            if size_bytes > max_bytes:
                raise AudioError(
                    "file_too_large",
                    f"Audio file exceeds the {max_bytes // (1024 * 1024)} MB limit.",
                    status_code=413,
                    size_bytes=size_bytes,
                )
            target.write(chunk)
    return size_bytes


def convert_to_wav(source: Path, destination: Path, max_duration_seconds: int) -> None:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("ffmpeg is not installed or is not available on PATH.")

    command = [
        ffmpeg,
        "-nostdin",
        "-hide_banner",
        "-loglevel",
        "error",
        "-xerror",
        "-y",
        "-i",
        str(source),
        "-t",
        str(max_duration_seconds + 1),
        "-map",
        "0:a:0",
        "-vn",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-c:a",
        "pcm_s16le",
        str(destination),
    ]
    try:
        result = subprocess.run(command, capture_output=True, timeout=30, check=False)
    except subprocess.TimeoutExpired as exc:
        raise AudioError("unreadable_audio", "Audio could not be decoded in time.") from exc

    if result.returncode != 0 or not destination.is_file() or destination.stat().st_size <= 44:
        raise AudioError("unreadable_audio", "The uploaded file is empty, corrupted, or not decodable audio.")


def probe_duration(audio_path: Path) -> float:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        raise RuntimeError("ffprobe is not installed or is not available on PATH.")

    command = [
        ffprobe,
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(audio_path),
    ]
    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )
    except subprocess.TimeoutExpired as exc:
        raise AudioError("unreadable_audio", "The audio duration could not be read.") from exc

    if result.returncode != 0:
        raise AudioError("unreadable_audio", "The uploaded audio could not be inspected.")

    try:
        duration = float(result.stdout.strip())
    except ValueError as exc:
        raise AudioError("unreadable_audio", "The uploaded audio has no valid duration.") from exc
    if not math.isfinite(duration) or duration <= 0:
        raise AudioError("unreadable_audio", "The uploaded audio has no valid duration.")
    return duration


def validate_audio_stream(audio_path: Path) -> None:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        raise RuntimeError("ffprobe is not installed or is not available on PATH.")

    command = [
        ffprobe,
        "-v",
        "error",
        "-select_streams",
        "a:0",
        "-show_entries",
        "stream=codec_type",
        "-of",
        "json",
        str(audio_path),
    ]
    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )
    except subprocess.TimeoutExpired as exc:
        raise AudioError("unreadable_audio", "The uploaded audio could not be inspected.") from exc

    if result.returncode != 0:
        raise AudioError("unreadable_audio", "The uploaded audio could not be inspected.")
    try:
        streams = json.loads(result.stdout).get("streams", [])
    except (json.JSONDecodeError, AttributeError) as exc:
        raise AudioError("unreadable_audio", "The uploaded audio could not be inspected.") from exc
    if not streams:
        raise AudioError("unreadable_audio", "The uploaded file contains no decodable audio stream.")
