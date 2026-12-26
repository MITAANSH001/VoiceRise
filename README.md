# VoiCeRise — Frontend Foundation

**Your Voice. Your Ideas. Your Growth.**

This is the UI-only frontend for VoiCeRise, an AI communication-coaching
platform. Nothing here talks to a real backend yet — all AI analysis,
speech-to-text, auth, and persistence are placeholders, structured so a
FastAPI backend can be wired in later without rewriting the UI.

## Tech stack

- React 18 + Vite
- React Router v6
- Tailwind CSS
- lucide-react icons

## Getting started

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## Project structure

```
src/
├── components/      Reusable UI: Button, Card, Sidebar, RecordingPanel,
│                     TimerRing, NewPracticeModal, PageHeader, ScoreCard,
│                     EmptyState, Toggle
├── pages/           One file per screen (Welcome, Onboarding, Home,
│                     Speaking, Interview, GD, JAM, Speech, Writing,
│                     Progress, History, Profile, Settings)
├── layouts/         DashboardLayout.jsx — sidebar + mobile drawer/bottom nav
├── context/          UserContext.jsx — name, level, goals, onboarding state
│                     (persisted to localStorage so a refresh doesn't lose it)
├── data/            placeholderData.js — every mock value used in the UI,
│                     kept in one place so it's obvious what to replace
├── utils/           api.js — placeholder service functions (submitBaseline
│                     Recording, analyzeRecording, fetchDashboardSummary).
│                     Swap their internals for real fetch() calls later —
│                     component code shouldn't need to change.
├── App.jsx          Route table
├── main.jsx         Entry point
└── index.css        Tailwind + base styles
```

## User journey

Welcome (`/`) → Onboarding (`/onboarding`, 4 steps) → Dashboard (`/app/*`).
`/app` and its sub-routes redirect back to onboarding if it hasn't been
completed yet (checked via `UserContext`).

## What's real vs. placeholder

Real: navigation, routing, onboarding flow and validation, state
management (name/level/goals persist across reloads), responsive layout,
modal, timers, word/character counts.

Placeholder: all scores (fluency, pronunciation, etc.), all AI feedback
text, all history/progress data, and every recording/analysis action —
these simulate a delay and return mock data from `src/utils/api.js` and
`src/data/placeholderData.js`.

## Connecting the real backend later

1. Replace the bodies of the functions in `src/utils/api.js` with real
   `fetch()` calls to your FastAPI backend.
2. Replace the arrays/objects in `src/data/placeholderData.js` with data
   fetched from those API calls (e.g. via `useEffect` + `useState`, or a
   data-fetching library if you add one).
3. `RecordingPanel.jsx` currently simulates recording with a timer only —
   swap its internals for the browser's `MediaRecorder` API and upload the
   resulting audio blob to your speech-processing endpoint.
4. Auth: there is none yet. `UserContext` stores profile state in
   `localStorage` only, as a stand-in for a logged-in user.

## Troubleshooting

- **Blank page / "Failed to resolve import"** — run `npm install` again;
  a dependency likely didn't install.
- **Tailwind classes not applying** — make sure you didn't rename files
  out of `src/`; `tailwind.config.js` only scans `index.html` and
  `src/**/*.{js,jsx}`.
- **Port already in use** — stop whatever else is running on 5173, or run
  `npm run dev -- --port 5174`.
- **Fonts look like a fallback serif/sans** — the app loads "Fraunces" and
  "Inter" from Google Fonts via `index.html`; they need an internet
  connection the first time they load.
- **Styles reset when refreshing mid-onboarding** — this is expected only
  if you clear localStorage; otherwise your name/level/goals persist
  under the `voicerise_user` key.
