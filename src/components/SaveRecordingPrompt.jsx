import { useEffect, useState } from 'react'
import { Check, Save } from 'lucide-react'
import Button from './Button.jsx'
import { useUser } from '../context/UserContext.jsx'

export default function SaveRecordingPrompt({ recording, type, title }) {
  const { savePractice } = useUser()
  const [decision, setDecision] = useState('pending')
  const [error, setError] = useState('')

  useEffect(() => {
    setDecision('pending')
    setError('')
  }, [recording])

  const save = async () => {
    setDecision('saving')
    setError('')
    try {
      await savePractice({ recording, type, title })
      setDecision('saved')
    } catch (err) {
      setDecision('pending')
      setError(err instanceof Error ? err.message : 'Could not save this recording.')
    }
  }

  if (decision === 'saved') {
    return (
      <p className="flex items-center justify-center gap-2 text-sm text-brand-600 dark:text-brand-300">
        <Check size={16} /> Saved to Recent Practices
      </p>
    )
  }
  if (decision === 'discarded') {
    return <p className="text-sm text-ink-faint">Not saved to Recent Practices.</p>
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-sm text-ink-soft dark:text-ink-faint">Save this recording to Recent Practices?</p>
      {error && <p role="alert" className="text-sm text-coral-500">{error}</p>}
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          icon={Save}
          size="sm"
          onClick={save}
          disabled={decision === 'saving'}
        >
          {decision === 'saving' ? 'Saving…' : 'Save Recording'}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setDecision('discarded')}
          disabled={decision === 'saving'}
        >
          Don’t Save
        </Button>
      </div>
    </div>
  )
}
