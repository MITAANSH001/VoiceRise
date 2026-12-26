import { useEffect, useRef, useState } from 'react'

function format(s) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

// Countdown ring, UI only. Counts down from durationSeconds when `running`.
export default function TimerRing({ durationSeconds, running, onComplete, label }) {
  const [remaining, setRemaining] = useState(durationSeconds)
  const intervalRef = useRef(null)

  useEffect(() => setRemaining(durationSeconds), [durationSeconds])

  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(intervalRef.current)
          onComplete?.()
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running])

  const pct = durationSeconds ? (remaining / durationSeconds) * 100 : 0
  const radius = 54
  const circumference = 2 * Math.PI * radius

  return (
    <div className="flex flex-col items-center">
      <svg width="128" height="128" viewBox="0 0 128 128" className="-rotate-90">
        <circle cx="64" cy="64" r={radius} fill="none" strokeWidth="8" className="stroke-ink/10 dark:stroke-white/10" />
        <circle
          cx="64" cy="64" r={radius} fill="none" strokeWidth="8" strokeLinecap="round"
          className="stroke-brand-500 transition-[stroke-dashoffset] duration-1000 ease-linear"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct / 100)}
        />
      </svg>
      <p className="font-display text-2xl text-ink dark:text-ink-inverted -mt-[4.6rem]">
        {format(remaining)}
      </p>
      {label && <p className="text-xs text-ink-faint mt-[3.4rem]">{label}</p>}
    </div>
  )
}
