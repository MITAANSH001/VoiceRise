import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import TimerRing from '../components/TimerRing.jsx'
import RecordingPanel from '../components/RecordingPanel.jsx'
import AnalysisResults from '../components/AnalysisResults.jsx'
import { analyzeRecording } from '../utils/api.js'

const topics = [
  'AI: Boon or Bane (impact on jobs, students, and daily life)',
  'Social Media: Connecting or Isolating Us?',
  'Smart Work vs. Hard Work',
  'Work-Life Balance and Burnout',
  'A Day Without My Smartphone / Internet',
  'Online Learning vs. Traditional Classroom Learning',
  'Leadership vs. Teamwork',
  'Money vs. Job Satisfaction (Career vs. Passion)',
  'Climate Change and Individual Responsibility',
  'A Failure or Mistake That Taught Me a Lesson',
]
const prepTime = 30
const recordingLimit = 60

export default function JAM() {
  const [topic, setTopic] = useState(topics[0])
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
      setAnalysisError(error instanceof Error ? error.message : 'Could not analyze this recording.')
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
        title="JAM Practice"
        description="Just a minute — organize your thoughts fast and speak with structure."
      />

      <Card className="p-5 mb-6">
        <label htmlFor="jam-topic" className="block text-xs text-brand-500 font-medium mb-2">
          Choose a topic
        </label>
        <select
          id="jam-topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          className="w-full rounded-xl border border-line dark:border-line-dark bg-surface-soft dark:bg-surface-darkSoft px-3 py-2 mb-4 text-ink dark:text-ink-inverted"
        >
          {topics.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <div className="flex gap-6 text-sm text-ink-soft dark:text-ink-faint">
          <span>Preparation: {prepTime}s</span>
          <span>Recording: up to 1 min</span>
        </div>
      </Card>

      {phase === 'setup' && (
        <Button onClick={() => setPhase('prep')}>Start Preparation</Button>
      )}

      {phase === 'prep' && (
        <Card className="p-8 flex flex-col items-center">
          <p className="text-sm text-ink-soft dark:text-ink-faint mb-5">
            Pick one main idea, two supporting points, and a short conclusion.
          </p>
          <TimerRing
            durationSeconds={prepTime}
            running
            onComplete={() => setPhase('record')}
            label="Preparing"
          />
          <Button className="mt-8" onClick={() => setPhase('record')}>Start Speaking</Button>
        </Card>
      )}

      {phase === 'record' && (
        <>
          <RecordingPanel
            maxSeconds={recordingLimit}
            analyzing={loading}
            onAnalyze={handleAnalyze}
            practiceType="JAM"
            practiceTitle={topic}
          />
          {loading && (
            <p className="text-center text-sm text-ink-faint mt-6">Analyzing your recording…</p>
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
