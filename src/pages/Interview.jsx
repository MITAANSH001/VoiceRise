import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import RecordingPanel from '../components/RecordingPanel.jsx'
import AnalysisResults from '../components/AnalysisResults.jsx'
import { interviewTypes, interviewRoles, difficultyLevels } from '../data/placeholderData.js'
import { analyzeRecording } from '../utils/api.js'

const interviewQuestions = {
  HR: 'Tell me about yourself.',
  Technical: 'Describe a technical problem you solved and the trade-offs you considered.',
  Behavioral: 'Tell me about a time you handled a challenging situation.',
  Project: 'Walk me through a project you worked on and your contribution.',
  Mixed: 'What is one strength you would bring to this role?',
}

const generalTips = [
  'Answer the question directly before adding background.',
  'Use a specific example and explain what you personally did.',
  'For experience questions, organize your answer as situation, task, action, result.',
  'Keep your answer focused and end with the outcome or lesson.',
]

function OptionGroup({ label, options, value, onChange }) {
  return (
    <div className="mb-6">
      <p className="text-sm font-medium text-ink dark:text-ink-inverted mb-2.5">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            onClick={() => onChange(option)}
            className={`px-4 py-2 rounded-full text-sm border transition-colors ${
              value === option
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-line dark:border-line-dark text-ink-soft dark:text-ink-faint hover:border-ink/30'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Interview() {
  const [type, setType] = useState('HR')
  const [role, setRole] = useState('Software Developer')
  const [difficulty, setDifficulty] = useState('Intermediate')
  const [started, setStarted] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState('')
  const question = interviewQuestions[type] || interviewQuestions.HR

  const handleAnalyze = async (recording) => {
    setLoading(true)
    setAnalysisError('')
    try {
      setAnalysis(await analyzeRecording(recording))
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : 'Could not analyze your answer.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fadeUp max-w-lg">
      {!started ? (
        <>
          <PageHeader
            eyebrow="Practice"
            title="Interview Preparation"
            description="Choose a mock interview prompt, prepare, record your answer, and get speech feedback."
          />
          <OptionGroup label="Interview Type" options={interviewTypes} value={type} onChange={setType} />
          <OptionGroup label="Role" options={interviewRoles} value={role} onChange={setRole} />
          <OptionGroup label="Difficulty" options={difficultyLevels} value={difficulty} onChange={setDifficulty} />

          <Card className="p-5 mb-6">
            <h2 className="text-sm font-medium text-ink dark:text-ink-inverted mb-2">
              Interview preparation tips
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-sm text-ink-soft dark:text-ink-faint">
              {generalTips.map((tip) => <li key={tip}>{tip}</li>)}
              {type === 'Technical' && (
                <li>Clarify assumptions and explain why you chose your approach.</li>
              )}
            </ul>
          </Card>
          <Button onClick={() => setStarted(true)}>Start Interview Practice</Button>
        </>
      ) : (
        <>
          <PageHeader eyebrow={`${type} · ${role} · ${difficulty}`} title="Interview Practice" />
          <Card className="p-5 mb-6">
            <p className="text-xs text-brand-500 font-medium mb-1">Practice question</p>
            <p className="font-display text-xl text-ink dark:text-ink-inverted">{question}</p>
            <p className="text-sm text-ink-soft dark:text-ink-faint mt-4">
              Record an answer up to 2 minutes. The analysis gives speech metrics and rule-based coaching.
            </p>
          </Card>
          <RecordingPanel
            maxSeconds={120}
            analyzing={loading}
            onAnalyze={handleAnalyze}
            practiceType="Interview"
            practiceTitle={question}
          />
          {loading && (
            <p className="text-center text-sm text-ink-faint mt-6">Analyzing your answer…</p>
          )}
          {analysisError && (
            <p role="alert" className="text-center text-sm text-coral-500 mt-6">{analysisError}</p>
          )}
          {analysis && !loading && <AnalysisResults analysis={analysis} />}
          <Button className="mt-6" variant="secondary" onClick={() => setStarted(false)}>
            Change interview setup
          </Button>
        </>
      )}
    </div>
  )
}
