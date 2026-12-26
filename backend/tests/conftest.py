import shutil
import subprocess
from pathlib import Path

import pytest


@pytest.fixture(scope="session")
def ffmpeg_binary() -> str:
    binary = shutil.which("ffmpeg")
    if not binary:
        pytest.skip("ffmpeg is required to generate test audio.")
    return binary


def make_sine(path: Path, duration: float, ffmpeg_binary: str) -> Path:
    subprocess.run(
        [
            ffmpeg_binary,
            "-nostdin",
            "-hide_banner",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            f"sine=frequency=440:sample_rate=16000:duration={duration}",
            "-ac",
            "1",
            "-ar",
            "16000",
            "-c:a",
            "pcm_s16le",
            "-y",
            str(path),
        ],
        check=True,
        capture_output=True,
    )
    return path
