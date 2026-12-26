import { TrendingDown, TrendingUp } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import ScoreCard from '../components/ScoreCard.jsx'
import { progressProfile, improvementStats } from '../data/placeholderData.js'
import { useUser } from '../context/UserContext.jsx'
import { formatDuration } from '../utils/audio.js'

function ImprovementRow({ label, from, to, unit, lowerIsBetter }) {
  const improved = lowerIsBetter === null ? true : lowerIsBetter ? to < from : to > from
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-line dark:border-line-dark last:border-0">
      <span className="text-sm text-ink dark:text-ink-inverted">{label}</span>
      <div className="flex items-center gap-2 text-sm">
        <span className="text-ink-faint">{from}{unit}</span>
        <span className="text-ink-faint">→</span>
        <span className="text-ink dark:text-ink-inverted font-medium">{to}{unit}</span>
        {improved ? (
          <TrendingUp size={15} className="text-brand-500" />
        ) : (
          <TrendingDown size={15} className="text-coral-500" />
        )}
      </div>
    </div>
  )
}

export default function Progress() {
  const { savedPractices } = useUser()

  return (
    <div className="animate-fadeUp">
      <PageHeader
        eyebrow="Improve"
        title="Progress"
        description="Your communication profile and improvement over time."
      />

      <h2 className="font-display text-xl text-ink dark:text-ink-inverted mb-4">Communication Profile</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
        {progressProfile.map((item) => (
          <ScoreCard key={item.key} label={item.label} value={item.value} />
        ))}
      </div>

      <h2 className="font-display text-xl text-ink dark:text-ink-inverted mb-4">Your Improvement</h2>
      <Card className="p-5 mb-10">
        {improvementStats.map((s) => (
          <ImprovementRow key={s.key} {...s} />
        ))}
      </Card>

      <h2 className="font-display text-xl text-ink dark:text-ink-inverted mb-4">Recent Practice</h2>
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
