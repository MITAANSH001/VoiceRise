import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import AnalysisResults from '../components/AnalysisResults.jsx'
import RecordingPanel from '../components/RecordingPanel.jsx'
import { analyzeRecording } from '../utils/api.js'

export default function Speaking() {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState('')

  const handleAnalyze = async (recording) => {
    setLoading(true)
    setAnalysisError('')
    try {
      const result = await analyzeRecording(recording)
      setAnalysis(result)
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : 'Could not analyze this recording.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fadeUp">
      <PageHeader
        eyebrow="Practice"
        title="Speaking Practice"
        description="Speak naturally on the prompt below — we'll capture your fluency, pace and clarity."
      />

      <Card className="p-5 mb-6">
        <p className="text-xs text-brand-500 font-medium mb-1">Topic</p>
        <p className="font-display text-lg text-ink dark:text-ink-inverted">
          "Tell me about yourself."
        </p>
      </Card>

      <RecordingPanel
        onAnalyze={handleAnalyze}
        practiceType="Speaking"
        practiceTitle="Tell me about yourself"
      />

      {loading && (
        <p className="text-center text-sm text-ink-faint mt-6">Analyzing your recording…</p>
      )}

      {analysisError && (
        <p role="alert" className="text-center text-sm text-coral-500 mt-6">{analysisError}</p>
      )}

      {analysis && !loading && (
        <AnalysisResults analysis={analysis} />
      )}
    </div>
  )
}
