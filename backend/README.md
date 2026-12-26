# VoiCeRise speech analysis API

A small FastAPI service that converts short audio clips to 16 kHz mono WAV,
transcribes with faster-whisper, computes deterministic speech metrics, and
returns rule-based coaching tips. Audio is held in a randomly named temporary
directory only while a request is processed; it is not saved to a database.
No LLM or paid API is used.

## Requirements

- Python 3.11
- `ffmpeg` and `ffprobe` on `PATH`
- For local CPU inference, enough disk space for the Whisper `base` model

## Run locally (Windows PowerShell)

From the project root:

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --host 127.0.0.1 --port 7860
```

The first local startup downloads the model specified by `WHISPER_MODEL`.
The service loads it once when the application starts.

Configuration is read from environment variables (or `backend/.env`):

- `ALLOWED_ORIGINS`: comma-separated browser origins; defaults to
  `http://localhost:5173`.
- `MAX_UPLOAD_MB`: maximum upload size; defaults to `10`.
- `MAX_DURATION_SECONDS`: maximum decoded duration; defaults to `180`.
- `WHISPER_MODEL`: faster-whisper model name; defaults to `base`.

## Test

With the virtual environment active and `ffmpeg` available:

```powershell
python -m pytest -q
```

The API tests generate short sine-wave fixtures with `ffmpeg`; no audio
fixtures are committed. The transcription function is mocked in API tests, so
tests do not download or load Whisper.

## Endpoints

### `GET /health`

Returns `{"status":"ok","model_loaded":true}` after startup and model loading.

### `POST /analyze`

Send `multipart/form-data` with a file field named `audio`. Accepted filename
extensions are `.mp3`, `.wav`, `.m4a`, `.webm`, and `.ogg`. The server validates
the size, decodes the audio with ffmpeg, checks the converted WAV duration,
then transcribes it.

Example: generate a local five-second WAV and analyze it:

```powershell
ffmpeg -f lavfi -i "sine=frequency=440:sample_rate=16000:duration=5" -ac 1 -ar 16000 -c:a pcm_s16le sample.wav
curl.exe -F "audio=@sample.wav;type=audio/wav" http://127.0.0.1:7860/analyze
```

The JSON response contains the transcript, word count, speaking pace, filler
counts, pauses, repeated words, clarity confidence, and coaching messages.
`clarity_score` is the mean Whisper word probability expressed as a
percentage. It is a transcription-confidence proxy, **not** a pronunciation
score or a guarantee of speech accuracy. Feedback uses fixed rules, not an AI
language model.

Errors use this shape:

```json
{
  "error": {
    "code": "too_short",
    "message": "Audio must be at least 1 second long."
  }
}
```

The service accepts at most 10 requests per IP per minute on `/analyze`, and
processes one transcription at a time. It does not log transcripts or audio;
application logs contain request ID, duration, byte size, and processing time.

## Deploy as a Hugging Face Docker Space

Create a new **Docker Space** and publish the contents of this `backend/`
directory as the Space repository root (so `Dockerfile` is at the repository
root). The Docker image installs ffmpeg and pre-downloads the `base` model at
build time. Set `ALLOWED_ORIGINS` in the Space variables to the exact origin
of the deployed frontend. The default container port is `7860`.

The Space endpoint is public and has no login; rate limiting is not a
replacement for authentication if the service later handles private user
data. Audio is never persisted by this application.
