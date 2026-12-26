import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import RecordingPanel from '../components/RecordingPanel.jsx'
import AnalysisResults from '../components/AnalysisResults.jsx'
import { difficultyLevels } from '../data/placeholderData.js'
import { analyzeRecording } from '../utils/api.js'

const recordingLimit = 120

export default function Speech() {
  const [topic, setTopic] = useState('The role of technology in shaping the future')
  const [difficulty, setDifficulty] = useState('Intermediate')
  const [started, setStarted] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState('')

  const handleAnalyze = async (recording) => {
    setLoading(true)
    setAnalysisError('')
    try {
      setAnalysis(await analyzeRecording(recording))
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : 'Could not analyze this speech.')
    } finally {
      setLoading(false)
    }
  }

  if (started) {
    return (
      <div className="animate-fadeUp max-w-lg">
        <PageHeader eyebrow={`Up to 2 min · ${difficulty}`} title="Speech Practice" />
        <Card className="p-5 mb-6">
          <p className="text-xs text-brand-500 font-medium mb-1">Topic</p>
          <p className="font-display text-lg text-ink dark:text-ink-inverted">{topic}</p>
        </Card>
        <RecordingPanel
          maxSeconds={recordingLimit}
          allowUpload={false}
          analyzing={loading}
          onAnalyze={handleAnalyze}
          practiceType="Speech"
          practiceTitle={topic}
        />
        {loading && (
          <p className="text-center text-sm text-ink-faint mt-6">Analyzing your speech…</p>
        )}
        {analysisError && (
          <p role="alert" className="text-center text-sm text-coral-500 mt-6">{analysisError}</p>
        )}
        {analysis && !loading && <AnalysisResults analysis={analysis} />}
        <Button className="mt-6" variant="secondary" onClick={() => setStarted(false)}>
          Change topic
        </Button>
      </div>
    )
  }

  return (
    <div className="animate-fadeUp max-w-lg">
      <PageHeader
        eyebrow="Practice"
        title="Speech Practice"
        description="Choose your topic and difficulty, then deliver a structured speech."
      />

      <label className="block text-sm font-medium text-ink dark:text-ink-inverted mb-2">Topic</label>
      <input
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        className="w-full rounded-xl border border-line dark:border-line-dark bg-surface-soft dark:bg-surface-darkSoft px-4 py-3 mb-5 text-ink dark:text-ink-inverted outline-none focus:border-brand-500"
      />

      <Card className="p-4 mb-5">
        <p className="text-sm font-medium text-ink dark:text-ink-inverted">Recording limit: 2 minutes</p>
        <p className="text-sm text-ink-soft dark:text-ink-faint mt-1">
          The recording stops automatically at the limit. You can listen before analyzing it.
        </p>
      </Card>

      <p className="text-sm font-medium text-ink dark:text-ink-inverted mb-2">Difficulty</p>
      <div className="flex flex-wrap gap-2 mb-7">
        {difficultyLevels.map((level) => (
          <button
            key={level}
            onClick={() => setDifficulty(level)}
            className={`px-4 py-2 rounded-full text-sm border transition-colors ${
              difficulty === level
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-line dark:border-line-dark text-ink-soft dark:text-ink-faint hover:border-ink/30'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      <Button onClick={() => setStarted(true)}>Start Speech</Button>
    </div>
  )
}
