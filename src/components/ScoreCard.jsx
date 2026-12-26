export default function ScoreCard({ label, value, suffix = '' }) {
  return (
    <div className="rounded-card border border-line dark:border-line-dark bg-surface-soft dark:bg-surface-darkSoft p-4">
      <p className="text-sm text-ink-soft dark:text-ink-faint mb-2">{label}</p>
      <div className="flex items-end justify-between">
        <span className="text-3xl font-display font-medium text-ink dark:text-ink-inverted">
          {value}
          <span className="text-base text-ink-faint">{suffix}</span>
        </span>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-ink/5 dark:bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-brand-500"
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
    </div>
  )
}
