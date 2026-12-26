import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, AudioLines } from 'lucide-react'

const lines = [
  "Hello, I'm VoiCeRise.",
  "Let's improve the way you communicate.",
]

const TYPE_SPEED = 38
const LINE_PAUSE = 500

export default function Welcome() {
  const navigate = useNavigate()
  const [lineIndex, setLineIndex] = useState(0)
  const [text, setText] = useState('')
  const [showCta, setShowCta] = useState(false)

  useEffect(() => {
    if (lineIndex >= lines.length) {
      const t = setTimeout(() => setShowCta(true), 300)
      return () => clearTimeout(t)
    }
    const full = lines[lineIndex]
    if (text.length < full.length) {
      const t = setTimeout(() => setText(full.slice(0, text.length + 1)), TYPE_SPEED)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      setLineIndex((i) => i + 1)
      setText('')
    }, LINE_PAUSE)
    return () => clearTimeout(t)
  }, [text, lineIndex])

  const completedLines = lines.slice(0, lineIndex)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface dark:bg-surface-dark px-6">
      <div className="w-full max-w-xl text-center">
        <div className="w-12 h-12 rounded-2xl bg-brand-500 flex items-center justify-center mx-auto mb-8">
          <AudioLines size={22} className="text-white" strokeWidth={2.25} />
        </div>

        <div className="min-h-[6.5rem] sm:min-h-[5.5rem] flex flex-col items-center justify-center gap-2">
          {completedLines.map((line, i) => (
            <p key={i} className="font-display text-2xl sm:text-3xl text-ink dark:text-ink-inverted">
              {line}
            </p>
          ))}
          {lineIndex < lines.length && (
            <p className="font-display text-2xl sm:text-3xl text-ink dark:text-ink-inverted">
              {text}
              <span className="inline-block w-[2px] h-6 sm:h-7 bg-brand-500 ml-1 align-middle animate-blink" />
            </p>
          )}
        </div>

        <p className="text-ink-soft dark:text-ink-faint mt-4 mb-10">
          Your Voice. Your Ideas. Your Growth.
        </p>

        <div
          className={`transition-all duration-500 ${
            showCta ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
        >
          <button
            onClick={() => navigate('/onboarding')}
            className="inline-flex items-center gap-2 rounded-full bg-brand-500 text-white px-6 py-3 text-sm font-medium hover:bg-brand-600 transition-colors shadow-soft"
          >
            Explore VoiCeRise
            <ArrowRight size={16} strokeWidth={2.25} />
          </button>
        </div>
      </div>
    </div>
  )
}
