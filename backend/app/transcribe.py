from pathlib import Path
from typing import Any


def load_whisper_model(model_name: str) -> Any:
    from faster_whisper import WhisperModel

    return WhisperModel(model_name, device="cpu", compute_type="int8")


def transcribe_file(audio_path: str | Path, model: Any) -> tuple[str, list[dict[str, Any]]]:
    segments, _ = model.transcribe(str(audio_path), word_timestamps=True)
    transcript_parts = []
    words = []

    for segment in segments:
        if segment.text:
            transcript_parts.append(segment.text.strip())
        for word in segment.words or []:
            words.append({
                "word": word.word,
                "start": word.start,
                "end": word.end,
                "probability": word.probability,
            })

    return " ".join(part for part in transcript_parts if part).strip(), words
