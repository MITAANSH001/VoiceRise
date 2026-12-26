# VoiCeRise

**Your Voice. Your Ideas. Your Growth.**

A speech-coaching app with a React/Vite frontend and a FastAPI speech-analysis
backend. The backend uses faster-whisper for transcription and rule-based
coaching. See [backend/README.md](backend/README.md) for backend setup.

## Tech stack

- React 18 + Vite
- React Router v6
- Tailwind CSS
- lucide-react icons

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/app`. Run the backend separately by following
[backend/README.md](backend/README.md). Local development uses
`http://127.0.0.1:7860` for speech analysis.

Build the frontend with:

```bash
npm run build
```

## Publish the frontend with GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` builds and publishes the
frontend when changes are pushed to `main`. In GitHub, set **Settings → Pages
→ Build and deployment → Source** to **GitHub Actions**. The project Pages URL
will be `https://mitaansh001.github.io/VoiceRise/`.

GitHub Pages hosts static frontend files only; it does not run FastAPI or
Whisper. On the published site, speech analysis displays a message explaining
that a separately hosted backend is required. Local development can still
analyze recordings when the backend is running.
