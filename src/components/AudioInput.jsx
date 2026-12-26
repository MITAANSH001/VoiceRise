import { useState } from 'react'
import AudioRecorder from './AudioRecorder.jsx'
import AudioUploader from './AudioUploader.jsx'
import { buildAudioObject } from '../utils/audio.js'

export default function AudioInput({
  onAudioSelected,
  practiceType = 'Speaking',
  practiceTitle = 'Speech recording',
}) {
  const [mode, setMode] = useState('record')

  const changeMode = (nextMode) => {
    if (mode === nextMode) return
    onAudioSelected?.(null)
    setMode(nextMode)
  }

  const handleRecording = (recording) => {
    const type = recording.mimeType || recording.blob.type || 'audio/webm'
    const extension = type.includes('wav')
      ? 'wav'
      : type.includes('mp4')
        ? 'm4a'
        : type.includes('ogg')
          ? 'ogg'
          : 'webm'

    onAudioSelected?.(
      buildAudioObject({
        source: 'recording',
        blob: recording.blob,
        url: recording.url,
        name: `recording.${extension}`,
        mimeType: type,
        duration: recording.duration,
      })
    )
  }

  const tabClass = (active) =>
    `rounded-lg px-4 py-2 text-sm font-medium ${
      active
        ? 'bg-brand-500 text-white'
        : 'text-ink-soft dark:text-ink-faint hover:bg-surface dark:hover:bg-surface-dark'
    }`

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex rounded-xl bg-surface-soft dark:bg-surface-darkSoft p-1">
        <button
          type="button"
          className={tabClass(mode === 'record')}
          aria-pressed={mode === 'record'}
          onClick={() => changeMode('record')}
        >
          Record voice
        </button>
        <button
          type="button"
          className={tabClass(mode === 'upload')}
          aria-pressed={mode === 'upload'}
          onClick={() => changeMode('upload')}
        >
          Upload audio
        </button>
      </div>

      {mode === 'record' ? (
        <AudioRecorder
          startLabel="Start Recording"
          continueLabel="Use This Recording"
          onContinue={handleRecording}
          onReset={() => onAudioSelected?.(null)}
          showSavePrompt
          practiceType={practiceType}
          practiceTitle={practiceTitle}
        />
      ) : (
        <AudioUploader
          maxSizeMB={10}
          maxDurationSeconds={180}
          onAudioSelected={onAudioSelected}
        />
      )}
    </div>
  )
}
