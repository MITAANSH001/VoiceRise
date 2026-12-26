import { useState } from 'react'
import { Mic, Square, RotateCcw } from 'lucide-react'
import Button from './Button.jsx'
import useAudioRecorder from '../hooks/useAudioRecorder.js'
import SaveRecordingPrompt from './SaveRecordingPrompt.jsx'
import AudioUploader from './AudioUploader.jsx'

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function RecordingPanel({
  onAnalyze,
  allowUpload = true,
  maxSeconds = 180,
  analyzing = false,
  practiceType = 'Speaking',
  practiceTitle = 'Speaking practice',
}) {
  const [uploadedAudio, setUploadedAudio] = useState(null)
  const { status, elapsed, recording, error, start, stop, reset } = useAudioRecorder({
    maxSeconds,
  })

  const startRecording = () => {
    setUploadedAudio(null)
    start()
  }

  return (
    <div className="rounded-card border border-line dark:border-line-dark bg-surface-soft dark:bg-surface-darkSoft p-8 flex flex-col items-center text-center">
      <div className="relative flex items-center justify-center w-24 h-24 mb-5">
        {status === 'recording' && (
          <span className="absolute inset-0 rounded-full bg-coral-500/30 animate-pulseRing" />
        )}
        <div
          className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-colors ${
            status === 'recording' ? 'bg-coral-500' : 'bg-brand-500'
          }`}
        >
          <Mic size={30} className="text-white" strokeWidth={2} />
        </div>
      </div>

      <p className="font-display text-3xl tabular-nums text-ink dark:text-ink-inverted mb-1">
        {formatTime(elapsed)}
        {Number.isFinite(maxSeconds) && ` / ${formatTime(maxSeconds)}`}
      </p>
      <p className="text-sm text-ink-soft dark:text-ink-faint mb-6">
        {(status === 'idle' || status === 'error') && 'Ready when you are.'}
        {status === 'requesting' && 'Waiting for microphone permission…'}
        {status === 'recording' && 'Recording — speak naturally.'}
        {status === 'recorded' && 'Recording captured — listen before continuing.'}
      </p>
      {error && <p role="alert" className="mb-4 text-sm text-coral-500">{error}</p>}

      {(status === 'idle' || status === 'error' || status === 'requesting') && (
        <div className="flex flex-col sm:flex-row gap-3">
          <Button icon={Mic} onClick={startRecording} disabled={status === 'requesting'}>
            {status === 'requesting' ? 'Waiting for microphone…' : 'Start Recording'}
          </Button>
        </div>
      )}

      {status === 'recording' && (
        <Button icon={Square} variant="danger" onClick={stop}>Stop</Button>
      )}

      {status === 'recorded' && (
        <div className="flex w-full flex-col items-center gap-4">
          <audio controls src={recording.url} className="w-full max-w-md" />
          <SaveRecordingPrompt
            recording={recording}
            type={practiceType}
            title={practiceTitle}
          />
          <div className="flex flex-col sm:flex-row gap-3">
            <Button icon={RotateCcw} variant="secondary" onClick={reset}>Retake</Button>
            <Button onClick={() => onAnalyze?.(recording)} disabled={analyzing}>
              {analyzing ? 'Analyzing…' : 'Analyze'}
            </Button>
          </div>
        </div>
      )}

      {allowUpload && (status === 'idle' || status === 'error') && (
        <div className="mt-5 w-full">
          <AudioUploader
            maxSizeMB={10}
            maxDurationSeconds={Number.isFinite(maxSeconds) ? maxSeconds : 180}
            label="Upload Audio"
            onAudioSelected={setUploadedAudio}
          />
          {uploadedAudio && (
            <Button
              className="mt-4"
              onClick={() => onAnalyze?.(uploadedAudio)}
              disabled={analyzing}
            >
              {analyzing ? 'Analyzing…' : 'Analyze Uploaded Audio'}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
