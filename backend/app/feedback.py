from typing import Any


def generate_feedback(metrics: dict[str, Any]) -> list[dict[str, str]]:
    messages: list[dict[str, str]] = []
    wpm = metrics["wpm"]
    if wpm < 110:
        messages.append({
            "type": "improve",
            "message": f"Your pace was {wpm} WPM. Try speaking in complete phrases and aim for at least 110 WPM.",
        })
    elif wpm > 170:
        messages.append({
            "type": "improve",
            "message": f"Your pace was {wpm} WPM. Slow down and pause briefly after each main point.",
        })
    else:
        messages.append({
            "type": "positive",
            "message": f"Your pace of {wpm} WPM is in the comfortable 110–170 WPM range.",
        })

    fillers = metrics["fillers"]
    if fillers["per_minute"] > 6:
        most_frequent = max(fillers["breakdown"], key=fillers["breakdown"].get)
        messages.append({
            "type": "improve",
            "message": f"You used “{most_frequent}” most often. Replace it with a short pause when gathering your thoughts.",
        })
    else:
        messages.append({
            "type": "positive",
            "message": f"You kept filler words to {fillers['per_minute']:.1f} per minute.",
        })

    pauses = metrics["pauses"]
    if pauses["longest_seconds"] > 2:
        messages.append({
            "type": "improve",
            "message": f"Your longest pause was {pauses['longest_seconds']:.1f} seconds. Prepare a transition phrase for the next point.",
        })
    elif pauses["count"] >= 5:
        messages.append({
            "type": "improve",
            "message": f"You had {pauses['count']} long pauses. Group related ideas into complete phrases.",
        })
    else:
        messages.append({
            "type": "positive",
            "message": "Your pauses stayed controlled; keep using them to separate ideas.",
        })

    clarity = metrics["clarity_score"]
    if clarity < 70:
        messages.append({
            "type": "improve",
            "message": f"Transcription clarity confidence was {clarity}%. Articulate word endings and keep the microphone closer.",
        })
    else:
        messages.append({
            "type": "positive",
            "message": f"Your words were transcribed with {clarity}% confidence. This is a clarity proxy, not a pronunciation score.",
        })

    return messages
