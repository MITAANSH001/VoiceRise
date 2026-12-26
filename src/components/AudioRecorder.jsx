import { Mic, Square, RotateCcw, ArrowRight } from "lucide-react";
import useAudioRecorder from "../hooks/useAudioRecorder";
import SaveRecordingPrompt from "./SaveRecordingPrompt.jsx";

const fmt = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/**
 * Reusable recorder UI. Reuse in Speaking / Interview / GD / JAM / Speech
 * by changing the props.
 *
 * Props:
 *  - maxSeconds   (default 30)
 *  - startLabel   (default "Start Baseline")
 *  - onContinue   ({ blob, url, duration, mimeType }) => void
 *  - continueLabel(default "Continue")
 *
 * NOTE: Tailwind classes below are neutral; swap them for your existing
 * VoiCeRise button/card classes so it matches the current design exactly.
 */
export default function AudioRecorder({
  maxSeconds = 30,
  startLabel = "Start Baseline",
  continueLabel = "Continue",
  onContinue,
  onReset,
  showSavePrompt = false,
  practiceType = "Speaking",
  practiceTitle = "Speech recording",
}) {
  const { status, elapsed, recording, error, start, stop, reset } =
    useAudioRecorder({ maxSeconds });

  const primaryBtn =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60";
  const secondaryBtn =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50";

  return (
    <div className="flex flex-col items-center gap-4">
      {(status === "idle" || status === "requesting" || status === "error") && (
        <button className={primaryBtn} onClick={start} disabled={status === "requesting"}>
          <Mic size={18} />
          {status === "requesting" ? "Waiting for microphone…" : startLabel}
        </button>
      )}

      {status === "error" && error && (
        <p role="alert" className="max-w-md text-center text-sm text-red-600">
          {error}
        </p>
      )}

      {status === "recording" && (
        <>
          <div className="flex items-center gap-3" aria-live="polite">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-red-600" />
            </span>
            <span className="font-medium text-red-600">Recording</span>
            <span className="font-mono text-lg tabular-nums">
              {fmt(elapsed)} / {fmt(maxSeconds)}
            </span>
          </div>
          <button className={primaryBtn} onClick={stop}>
            <Square size={18} /> Stop Recording
          </button>
        </>
      )}

      {status === "recorded" && recording && (
        <>
          <audio controls src={recording.url} className="w-full max-w-md" />
          <p className="text-sm text-slate-500">
            Recorded {fmt(elapsed)} — listen back before continuing.
          </p>
          {showSavePrompt && (
            <SaveRecordingPrompt
              recording={recording}
              type={practiceType}
              title={practiceTitle}
            />
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <button
              className={secondaryBtn}
              onClick={() => {
                reset()
                onReset?.()
              }}
            >
              <RotateCcw size={18} /> Record Again
            </button>
            <button className={primaryBtn} onClick={() => onContinue?.(recording)}>
              {continueLabel} <ArrowRight size={18} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
