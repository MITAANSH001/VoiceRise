import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import TimerRing from '../components/TimerRing.jsx'
import RecordingPanel from '../components/RecordingPanel.jsx'
import AnalysisResults from '../components/AnalysisResults.jsx'
import { analyzeRecording } from '../utils/api.js'

const topic = 'Should Artificial Intelligence replace human jobs?'
const prepTime = 60
const recordingLimit = 180
const preparationTips = [
  'State your position clearly, then support it with one reason or example.',
  'Listen to other speakers and respond to their points instead of repeating yours.',
  'Keep your tone respectful, concise, and open to different views.',
  'Help the group move forward by summarizing shared ideas.',
]

export default function GD() {
  const [phase, setPhase] = useState('setup')
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState('')

  const handleAnalyze = async (recording) => {
    setLoading(true)
    setAnalysisError('')
    try {
      setAnalysis(await analyzeRecording(recording))
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : 'Could not analyze your contribution.')
    } finally {
      setLoading(false)
    }
  }

  const practiceAgain = () => {
    setAnalysis(null)
    setAnalysisError('')
    setPhase('setup')
  }

  return (
    <div className="animate-fadeUp max-w-lg">
      <PageHeader
        eyebrow="Practice"
        title="Group Discussion Practice"
        description="Prepare your stance, then record and analyze your contribution."
      />

      <Card className="p-5 mb-6">
        <p className="text-xs text-brand-500 font-medium mb-1">Topic</p>
        <p className="font-display text-lg text-ink dark:text-ink-inverted mb-4">{topic}</p>
        <div className="flex gap-6 text-sm text-ink-soft dark:text-ink-faint mb-5">
          <span>Preparation: 1 min</span>
          <span>Recording: up to 3 min</span>
        </div>
        <h2 className="text-sm font-medium text-ink dark:text-ink-inverted mb-2">GD preparation tips</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm text-ink-soft dark:text-ink-faint">
          {preparationTips.map((tip) => <li key={tip}>{tip}</li>)}
        </ul>
      </Card>

      {phase === 'setup' && <Button onClick={() => setPhase('prep')}>Start GD Preparation</Button>}

      {phase === 'prep' && (
        <Card className="p-8 flex flex-col items-center">
          <p className="text-sm text-ink-soft dark:text-ink-faint mb-6">
            Note your opening position and one supporting example.
          </p>
          <TimerRing
            durationSeconds={prepTime}
            running
            onComplete={() => setPhase('record')}
            label="Preparing"
          />
          <Button variant="secondary" className="mt-8" onClick={() => setPhase('record')}>
            Skip to recording
          </Button>
        </Card>
      )}

      {phase === 'record' && (
        <>
          <RecordingPanel
            maxSeconds={recordingLimit}
            analyzing={loading}
            onAnalyze={handleAnalyze}
            practiceType="GD"
            practiceTitle={topic}
          />
          {loading && (
            <p className="text-center text-sm text-ink-faint mt-6">Analyzing your contribution…</p>
          )}
          {analysisError && (
            <p role="alert" className="text-center text-sm text-coral-500 mt-6">{analysisError}</p>
          )}
          {analysis && !loading && <AnalysisResults analysis={analysis} />}
          <Button className="mt-6" variant="secondary" onClick={practiceAgain}>
            Practice again
          </Button>
        </>
      )}
    </div>
  )
}
