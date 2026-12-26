import os
from dataclasses import dataclass

from dotenv import load_dotenv


@dataclass(frozen=True)
class Settings:
    allowed_origins: tuple[str, ...] = ("http://localhost:5173",)
    max_upload_mb: int = 10
    max_duration_seconds: int = 60
    whisper_model: str = "base"

    @classmethod
    def from_env(cls) -> "Settings":
        load_dotenv()
        try:
            max_upload_mb = int(os.getenv("MAX_UPLOAD_MB", "10"))
            max_duration_seconds = int(os.getenv("MAX_DURATION_SECONDS", "180"))
        except ValueError as exc:
            raise RuntimeError("MAX_UPLOAD_MB and MAX_DURATION_SECONDS must be integers.") from exc

        if max_upload_mb < 1 or max_duration_seconds < 1:
            raise RuntimeError("MAX_UPLOAD_MB and MAX_DURATION_SECONDS must be positive.")

        origins = tuple(
            origin.strip()
            for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
            if origin.strip()
        )
        return cls(
            allowed_origins=origins,
            max_upload_mb=max_upload_mb,
            max_duration_seconds=max_duration_seconds,
            whisper_model=os.getenv("WHISPER_MODEL", "base").strip() or "base",
        )
