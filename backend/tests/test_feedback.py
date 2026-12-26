from app.feedback import generate_feedback


def test_feedback_contains_between_three_and_five_short_messages():
    feedback = generate_feedback({
        "wpm": 140,
        "fillers": {"per_minute": 2.0, "breakdown": {}},
        "pauses": {"count": 1, "longest_seconds": 0.8},
        "clarity_score": 88,
    })

    assert 3 <= len(feedback) <= 5
    assert all(item["type"] in {"positive", "improve"} for item in feedback)
    assert any(item["type"] == "positive" for item in feedback)
    assert any("confidence" in item["message"] for item in feedback)


def test_feedback_names_frequent_filler_and_gives_targeted_tips():
    feedback = generate_feedback({
        "wpm": 190,
        "fillers": {"per_minute": 8.0, "breakdown": {"um": 2, "like": 6}},
        "pauses": {"count": 5, "longest_seconds": 2.5},
        "clarity_score": 60,
    })

    messages = " ".join(item["message"] for item in feedback)
    assert len(feedback) == 4
    assert "like" in messages
    assert "pause" in messages.lower()
    assert "microphone" in messages
