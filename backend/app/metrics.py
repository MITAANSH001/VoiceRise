import math
import re
from collections import Counter
from typing import Any


_WORD_PATTERN = re.compile(r"\b[\w]+(?:['’][\w]+)*\b", re.UNICODE)
_FILLER_PATTERN = re.compile(
    r"\b(?:you\s+know|i\s+mean|basically|actually|literally|um|uh|er|ah|like)\b",
    re.IGNORECASE,
)
_SO_PATTERN = re.compile(r"(?:^|[\n.!?;:,])\s*so\b", re.IGNORECASE | re.MULTILINE)
_STOP_WORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an",
    "and", "any", "are", "as", "at", "be", "because", "been", "before",
    "being", "below", "between", "both", "but", "by", "can", "cannot", "could",
    "did", "do", "does", "doing", "down", "during", "each", "few", "for",
    "from", "further", "had", "has", "have", "he", "her", "here", "hers",
    "herself", "him", "himself", "his", "how", "i", "if", "in", "into", "is",
    "it", "its", "itself", "just", "me", "more", "most", "my", "myself", "no",
    "nor", "not", "now", "of", "off", "on", "once", "only", "or", "other",
    "our", "ours", "ourselves", "out", "over", "own", "same", "she", "should",
    "so", "some", "such", "than", "that", "the", "their", "theirs", "them",
    "themselves", "then", "there", "these", "they", "this", "those", "through",
    "to", "under", "until", "up", "us", "very", "was", "we", "were", "what",
    "when", "where", "which", "while", "who", "whom", "why", "will", "with",
    "would", "you", "your", "yours", "yourself", "yourselves",
}


def _value(word: Any, name: str, default: Any = None) -> Any:
    if isinstance(word, dict):
        return word.get(name, default)
    return getattr(word, name, default)


def _timed_words(words: list[Any]) -> list[tuple[float, float, Any]]:
    timed = []
    for word in words:
        try:
            start = float(_value(word, "start"))
            end = float(_value(word, "end"))
        except (TypeError, ValueError):
            continue
        if math.isfinite(start) and math.isfinite(end) and end >= start:
            timed.append((start, end, word))
    return sorted(timed, key=lambda item: item[0])


def compute_metrics(transcript: str, words: list[Any], duration_seconds: float) -> dict[str, Any]:
    cleaned_transcript = transcript.strip()
    tokens = _WORD_PATTERN.findall(cleaned_transcript)
    word_count = len(tokens)
    timed_words = _timed_words(words)

    speaking_seconds = 0.0
    wpm = 0
    if timed_words:
        speaking_seconds = max(0.0, timed_words[-1][1] - timed_words[0][0])
        if speaking_seconds > 0:
            wpm = round(word_count / speaking_seconds * 60)

    filler_counts = Counter(
        re.sub(r"\s+", " ", match.group(0).lower())
        for match in _FILLER_PATTERN.finditer(cleaned_transcript)
    )
    so_count = len(_SO_PATTERN.findall(cleaned_transcript))
    if so_count:
        filler_counts["so"] += so_count
    fillers_total = sum(filler_counts.values())
    fillers_per_minute = fillers_total / duration_seconds * 60 if duration_seconds > 0 else 0.0

    gaps = [
        max(0.0, timed_words[index + 1][0] - timed_words[index][1])
        for index in range(len(timed_words) - 1)
    ]
    pauses = [gap for gap in gaps if gap > 0.6]

    probabilities = []
    for _, _, word in timed_words:
        try:
            probability = float(_value(word, "probability"))
        except (TypeError, ValueError):
            continue
        if math.isfinite(probability) and 0 <= probability <= 1:
            probabilities.append(probability)
    clarity_score = round(sum(probabilities) / len(probabilities) * 100) if probabilities else 0

    repeated_counts = Counter(token.casefold() for token in tokens)
    repeated_words = [
        {"word": word, "count": count}
        for word, count in sorted(repeated_counts.items(), key=lambda item: (-item[1], item[0]))
        if count >= 4 and word not in _STOP_WORDS
    ][:5]

    return {
        "transcript": cleaned_transcript,
        "word_count": word_count,
        "speaking_seconds": round(speaking_seconds, 2),
        "wpm": wpm,
        "fillers": {
            "total": fillers_total,
            "per_minute": round(fillers_per_minute, 2),
            "breakdown": dict(sorted(filler_counts.items())),
        },
        "pauses": {
            "count": len(pauses),
            "total_seconds": round(sum(pauses), 2),
            "longest_seconds": round(max(pauses, default=0.0), 2),
        },
        "clarity_score": clarity_score,
        "repeated_words": repeated_words,
    }
