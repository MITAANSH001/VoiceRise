import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'

const PROMPT = 'Write about the impact of artificial intelligence on education.'

export default function Writing() {
  const [text, setText] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const chars = text.length

  return (
    <div className="animate-fadeUp max-w-2xl">
      <PageHeader
        eyebrow="Practice"
        title="Writing Practice"
        description="Respond to the prompt below. Aim for clear structure and a strong conclusion."
      />

      <Card className="p-5 mb-5">
        <p className="text-xs text-brand-500 font-medium mb-1">Prompt</p>
        <p className="font-display text-lg text-ink dark:text-ink-inverted">{PROMPT}</p>
      </Card>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start writing here…"
        rows={12}
        className="w-full rounded-card border border-line dark:border-line-dark bg-surface-soft dark:bg-surface-darkSoft px-4 py-3 text-ink dark:text-ink-inverted placeholder:text-ink-faint outline-none focus:border-brand-500 resize-y leading-relaxed"
      />

      <div className="flex items-center justify-between mt-3 mb-6 text-sm text-ink-faint">
        <span>{words} words · {chars} characters</span>
      </div>

      <Button onClick={() => setSubmitted(true)} disabled={!text.trim()}>Submit</Button>

      {submitted && (
        <Card className="p-5 mt-6 animate-fadeUp">
          <p className="text-sm font-medium text-ink dark:text-ink-inverted mb-1.5">Submitted</p>
          <p className="text-sm text-ink-soft dark:text-ink-faint">
            AI evaluation of grammar, structure and idea development will appear here once connected.
          </p>
        </Card>
      )}
    </div>
  )
}
