import { useState } from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom'
import { Target, ArrowRight } from 'lucide-react'
import { useUser } from '../context/UserContext.jsx'
import { communicationProfile, todaysFocus } from '../data/placeholderData.js'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import ScoreCard from '../components/ScoreCard.jsx'
import AudioInput from '../components/AudioInput.jsx'
import AnalysisResults from '../components/AnalysisResults.jsx'
import { analyzeRecording } from '../utils/api.js'
import { formatDuration } from '../utils/audio.js'

export default function Home() {
  const { user, savedPractices, savedPracticeError } = useUser()
  const { openNewPractice } = useOutletContext()
  const navigate = useNavigate()
  const [selectedAudio, setSelectedAudio] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState('')
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const handleAudioSelected = (audio) => {
    setSelectedAudio(audio)
    setAnalysis(null)
    setAnalysisError('')
  }

  const handleAnalyze = async () => {
    setAnalysisLoading(true)
    setAnalysisError('')
    try {
      setAnalysis(await analyzeRecording(selectedAudio))
    } catch (error) {
      setAnalysisError(error instanceof Error ? error.message : 'Could not analyze this recording.')
    } finally {
      setAnalysisLoading(false)
    }
  }

  return (
    <div className="animate-fadeUp">
      <p className="text-ink-faint text-sm mb-1">{greeting}</p>
      <h1 className="font-display text-2xl sm:text-3xl text-ink dark:text-ink-inverted mb-1">
        {user.name || 'there'}
      </h1>
      <p className="text-ink-soft dark:text-ink-faint mb-8">
        Ready to improve your communication today?
      </p>

      <Card className="p-6 mb-10 bg-brand-500 border-none">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <Target size={18} className="text-white" strokeWidth={2} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-white/70 mb-1">Today's Focus</p>
            <p className="text-white font-display text-lg leading-snug">{todaysFocus.title}</p>
          </div>
        </div>
        <button
          onClick={openNewPractice}
          className="inline-flex items-center gap-2 rounded-full bg-white text-brand-600 px-5 py-2.5 text-sm font-medium hover:bg-white/90 transition-colors"
        >
          {todaysFocus.ctaLabel}
          <ArrowRight size={15} strokeWidth={2.25} />
        </button>
      </Card>

      <Card className="p-6 mb-10">
        <div className="mb-5">
          <h2 className="font-display text-xl text-ink dark:text-ink-inverted mb-1">
            Analyze Your Speech
          </h2>
          <p className="text-sm text-ink-soft dark:text-ink-faint">
            Record yourself or upload an existing audio file to analyze your speaking.
          </p>
        </div>

        <AudioInput onAudioSelected={handleAudioSelected} />
        {selectedAudio && (
          <div className="mt-5 flex flex-col items-center gap-3">
            <Button onClick={handleAnalyze} disabled={analysisLoading}>
              {analysisLoading ? 'Analyzing…' : 'Analyze Recording'}
            </Button>
            {analysisError && (
              <p role="alert" className="text-sm text-coral-500">{analysisError}</p>
            )}
          </div>
        )}
        {analysis && !analysisLoading && <AnalysisResults analysis={analysis} />}
      </Card>

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl text-ink dark:text-ink-inverted">Communication Profile</h2>
        <button
          onClick={() => navigate('/app/progress')}
          className="text-sm text-brand-600 dark:text-brand-300 hover:underline"
        >
          View progress
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
        {communicationProfile.map((item) => (
          <ScoreCard key={item.key} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl text-ink dark:text-ink-inverted">Recent Practice</h2>
        <button
          onClick={() => navigate('/app/history')}
          className="text-sm text-brand-600 dark:text-brand-300 hover:underline"
        >
          See all
        </button>
      </div>
      {savedPracticeError && (
        <p role="alert" className="mb-3 text-sm text-coral-500">{savedPracticeError}</p>
      )}
      {savedPractices.length === 0 ? (
        <p className="text-sm text-ink-faint">Your saved recordings will appear here.</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {savedPractices.slice(0, 4).map((practice) => (
            <Card key={practice.id} className="p-4">
              <p className="text-xs text-brand-500 font-medium mb-1">{practice.type}</p>
              <p className="text-sm font-medium text-ink dark:text-ink-inverted mb-1">
                {practice.title}
              </p>
              <p className="text-xs text-ink-faint mb-3">
                {new Date(practice.createdAt).toLocaleString()} · {formatDuration(practice.duration)}
              </p>
              <audio controls src={practice.url} className="w-full" />
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
