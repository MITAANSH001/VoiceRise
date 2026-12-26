const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:7860'
).replace(/\/+$/, '')

function getRecordingFilename(recording) {
  if (recording.name) return recording.name

  const mimeType = recording.mimeType || recording.blob.type || ''
  const extension = mimeType.includes('wav')
    ? 'wav'
    : mimeType.includes('mp4')
      ? 'm4a'
      : mimeType.includes('ogg')
        ? 'ogg'
        : mimeType.includes('mpeg')
          ? 'mp3'
          : 'webm'

  return `recording.${extension}`
}

async function postRecording(recording) {
  if (!recording?.blob) {
    throw new Error('Select or record audio before starting the analysis.')
  }

  const formData = new FormData()
  formData.append('audio', recording.blob, getRecordingFilename(recording))

  let response
  try {
    response = await fetch(`${API_BASE_URL}/analyze`, {
      method: 'POST',
      body: formData,
    })
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(`Could not connect to the speech backend at ${API_BASE_URL}.`)
    }
    throw error
  }

  let result
  try {
    result = await response.json()
  } catch {
    throw new Error(`The speech backend returned an invalid response (HTTP ${response.status}).`)
  }

  if (!response.ok) {
    throw new Error(result?.error?.message || `Speech analysis failed (HTTP ${response.status}).`)
  }

  return result
}

export function submitBaselineRecording(recording) {
  return postRecording(recording)
}

export function analyzeRecording(recording) {
  return postRecording(recording)
}

export async function fetchDashboardSummary() {
  return { ok: true }
}
