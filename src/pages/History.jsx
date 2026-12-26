import { useState } from 'react'
import { History as HistoryIcon } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { useUser } from '../context/UserContext.jsx'
import { formatDuration } from '../utils/audio.js'

const filters = ['All', 'Baseline', 'Speaking', 'Interview', 'GD', 'JAM', 'Speech', 'Writing']

export default function History() {
  const [filter, setFilter] = useState('All')
  const { savedPractices, savedPracticeError } = useUser()
  const sessions =
    filter === 'All'
      ? savedPractices
      : savedPractices.filter((practice) => practice.type === filter)

  return (
    <div className="animate-fadeUp">
      <PageHeader eyebrow="Improve" title="History" description="Every practice session, in one place." />

      <div className="flex flex-wrap gap-2 mb-6">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
              filter === f
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-line dark:border-line-dark text-ink-soft dark:text-ink-faint hover:border-ink/30'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {savedPracticeError && (
        <p role="alert" className="mb-4 text-sm text-coral-500">{savedPracticeError}</p>
      )}
      {sessions.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="No saved recordings yet"
          description="Save a recording after you finish to see it in your history."
        />
      ) : (
        <div className="space-y-3">
          {sessions.map((practice) => (
            <Card key={practice.id} className="p-4">
              <div className="mb-3">
                <p className="text-xs text-brand-500 font-medium mb-1">{practice.type}</p>
                <p className="text-sm font-medium text-ink dark:text-ink-inverted">
                  {practice.title}
                </p>
                <p className="text-xs text-ink-faint mt-1">
                  {new Date(practice.createdAt).toLocaleString()} · {formatDuration(practice.duration)}
                </p>
              </div>
              <audio controls src={practice.url} className="w-full" />
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
