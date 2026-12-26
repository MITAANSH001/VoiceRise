import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Mic, Upload, Briefcase, Users, Zap, Mic2, PenLine } from 'lucide-react'
import { newPracticeOptions } from '../data/placeholderData.js'

const icons = { Mic, Upload, Briefcase, Users, Zap, Mic2, PenLine }

const routes = {
  record: '/app/speaking',
  upload: '/app/speaking',
  interview: '/app/interview',
  gd: '/app/gd',
  jam: '/app/jam',
  speech: '/app/speech',
  writing: '/app/writing',
}

export default function NewPracticeModal({ open, onClose }) {
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const go = (id) => {
    onClose()
    navigate(routes[id] || '/app')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px] animate-fadeUp"
        onClick={onClose}
      />
      <div className="relative w-full sm:max-w-lg bg-surface-soft dark:bg-surface-darkSoft rounded-t-2xl sm:rounded-2xl border border-line dark:border-line-dark shadow-pop p-5 sm:p-6 max-h-[85vh] overflow-y-auto animate-fadeUp">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl text-ink dark:text-ink-inverted">New Practice</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-ink/5 dark:hover:bg-white/10 text-ink-soft dark:text-ink-faint"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-2">
          {newPracticeOptions.map((opt) => {
            const Icon = icons[opt.icon]
            return (
              <button
                key={opt.id}
                onClick={() => go(opt.id)}
                className="flex items-start gap-3.5 text-left p-3.5 rounded-xl border border-line dark:border-line-dark hover:border-brand-500/50 hover:bg-brand-50/60 dark:hover:bg-brand-500/5 transition-colors"
              >
                <div className="w-9 h-9 shrink-0 rounded-lg bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center text-brand-500">
                  <Icon size={17} strokeWidth={2} />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink dark:text-ink-inverted">{opt.title}</p>
                  <p className="text-xs text-ink-soft dark:text-ink-faint mt-0.5">{opt.description}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
