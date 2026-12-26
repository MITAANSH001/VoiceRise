import pytest

from app.metrics import compute_metrics


def test_metrics_counts_fillers_pauses_clarity_and_wpm():
    words = [
        {"word": "Um", "start": 0.0, "end": 0.2, "probability": 0.9},
        {"word": "we", "start": 0.3, "end": 0.5, "probability": 0.8},
        {"word": "like", "start": 1.2, "end": 1.4, "probability": 0.7},
        {"word": "you", "start": 1.5, "end": 1.6, "probability": 0.9},
        {"word": "know", "start": 1.6, "end": 1.8, "probability": 0.8},
        {"word": "so", "start": 2.7, "end": 2.9, "probability": 0.9},
        {"word": "go", "start": 3.0, "end": 3.2, "probability": 0.9},
        {"word": "uh", "start": 3.4, "end": 3.6, "probability": 0.8},
    ]

    metrics = compute_metrics(
        "  Um we like, you know. So go uh  ",
        words,
        duration_seconds=4.0,
    )

    assert metrics["transcript"] == "Um we like, you know. So go uh"
    assert metrics["word_count"] == 8
    assert metrics["speaking_seconds"] == pytest.approx(3.6)
    assert metrics["wpm"] == round(8 / 3.6 * 60)
    assert metrics["fillers"] == {
        "total": 5,
        "per_minute": 75.0,
        "breakdown": {"like": 1, "so": 1, "uh": 1, "um": 1, "you know": 1},
    }
    assert metrics["pauses"] == {
        "count": 2,
        "total_seconds": 1.6,
        "longest_seconds": 0.9,
    }
    assert metrics["clarity_score"] == 84


def test_so_is_only_counted_at_sentence_or_clause_start():
    metrics = compute_metrics(
        "So we start, so we continue because it is so useful.",
        [
            {"word": "So", "start": 0, "end": 0.2, "probability": 0.9},
            {"word": "we", "start": 0.2, "end": 0.3, "probability": 0.9},
        ],
        duration_seconds=3,
    )

    assert metrics["fillers"]["breakdown"] == {"so": 2}


def test_repeated_words_excludes_stopwords_and_requires_four_occurrences():
    transcript = "The practice, the practice; the practice, the practice."
    words = [{"word": "practice", "start": 0, "end": 0.2, "probability": 0.9}]

    metrics = compute_metrics(transcript, words, duration_seconds=5)

    assert metrics["repeated_words"] == [{"word": "practice", "count": 4}]
