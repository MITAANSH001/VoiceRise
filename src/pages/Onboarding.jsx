import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Check } from 'lucide-react'
import { useUser } from '../context/UserContext.jsx'
import { onboardingLevels, onboardingGoals } from '../data/placeholderData.js'
import AudioInput from '../components/AudioInput.jsx'
import Button from '../components/Button.jsx'

const TOTAL_STEPS = 4

export default function Onboarding() {
  const navigate = useNavigate()
  const { user, updateUser } = useUser()
  const [step, setStep] = useState(1)
  const [name, setName] = useState(user.name)
  const [level, setLevel] = useState(user.level)
  const [goals, setGoals] = useState(user.goals)
  const [nameError, setNameError] = useState('')
  const [baselineAudio, setBaselineAudio] = useState(null)

  const toggleGoal = (goal) => {
    setGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]))
  }

  const next = () => {
    if (step === 1) {
      if (!name.trim()) {
        setNameError('Tell us your name to continue.')
        return
      }
      updateUser({ name: name.trim() })
    }
    if (step === 2 && level) updateUser({ level })
    if (step === 3) updateUser({ goals })
    setStep((s) => Math.min(s + 1, TOTAL_STEPS))
  }

  const back = () => setStep((s) => Math.max(s - 1, 1))


  const finish = () => {
    updateUser({ onboardingComplete: true, baselineComplete: true })
    navigate('/app')
  }

  return (
    <div className="min-h-screen bg-surface dark:bg-surface-dark flex flex-col">
      <div className="max-w-xl w-full mx-auto px-6 pt-10 pb-4">
        <div className="flex gap-1.5">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i < step ? 'bg-brand-500' : 'bg-ink/10 dark:bg-white/10'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-xl py-10">
          {step === 1 && (
            <div className="animate-fadeUp">
              <h1 className="font-display text-2xl sm:text-3xl text-ink dark:text-ink-inverted mb-2">
                Let's get to know you.
              </h1>
              <p className="text-ink-soft dark:text-ink-faint mb-8">
                We'll use this to personalize your practice sessions.
              </p>
              <label className="block text-sm font-medium text-ink dark:text-ink-inverted mb-2">
                Your name
              </label>
              <input
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setNameError('')
                }}
                placeholder="e.g. Aditi Rao"
                className="w-full rounded-xl border border-line dark:border-line-dark bg-surface-soft dark:bg-surface-darkSoft px-4 py-3 text-ink dark:text-ink-inverted placeholder:text-ink-faint focus:border-brand-500 outline-none"
              />
              {nameError && <p className="text-coral-500 text-sm mt-2">{nameError}</p>}
            </div>
          )}

          {step === 2 && (
            <div className="animate-fadeUp">
              <h1 className="font-display text-2xl sm:text-3xl text-ink dark:text-ink-inverted mb-2">
                How would you describe your current communication level?
              </h1>
              <p className="text-ink-soft dark:text-ink-faint mb-8">
                There's no wrong answer — this just sets your starting point.
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {onboardingLevels.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setLevel(opt.label)}
                    className={`text-left p-4 rounded-xl border transition-colors ${
                      level === opt.label
                        ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10'
                        : 'border-line dark:border-line-dark hover:border-ink/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-ink dark:text-ink-inverted">{opt.label}</span>
                      {level === opt.label && <Check size={16} className="text-brand-500" />}
                    </div>
                    <p className="text-sm text-ink-soft dark:text-ink-faint">{opt.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fadeUp">
              <h1 className="font-display text-2xl sm:text-3xl text-ink dark:text-ink-inverted mb-2">
                What do you want to improve?
              </h1>
              <p className="text-ink-soft dark:text-ink-faint mb-8">Pick as many as apply.</p>
              <div className="flex flex-wrap gap-2.5">
                {onboardingGoals.map((goal) => {
                  const active = goals.includes(goal)
                  return (
                    <button
                      key={goal}
                      onClick={() => toggleGoal(goal)}
                      className={`px-4 py-2 rounded-full text-sm border transition-colors ${
                        active
                          ? 'border-brand-500 bg-brand-500 text-white'
                          : 'border-line dark:border-line-dark text-ink-soft dark:text-ink-faint hover:border-ink/30'
                      }`}
                    >
                      {goal}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-fadeUp">
              <h1 className="font-display text-2xl sm:text-3xl text-ink dark:text-ink-inverted mb-2">
                Let's establish your baseline.
              </h1>
              <p className="text-ink-soft dark:text-ink-faint mb-8">
                Before we build your personal improvement plan, give a 30-second introduction about yourself.
              </p>

             <AudioInput
  onAudioSelected={setBaselineAudio}
/>
            </div>
          )}

          <div className="flex items-center justify-between mt-10">
            {step > 1 ? (
              <Button variant="ghost" icon={ArrowLeft} onClick={back}>Back</Button>
            ) : <span />}

            {step < TOTAL_STEPS ? (
              <Button icon={ArrowRight} iconPosition="right" onClick={next}>Continue</Button>
            ) : (
              <Button
                icon={ArrowRight}
                iconPosition="right"
                onClick={finish}
                disabled={!baselineAudio}
              >
                Go to Dashboard
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
