export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center text-center py-16 px-6 rounded-card border border-dashed border-line dark:border-line-dark">
      {Icon && (
        <div className="w-11 h-11 rounded-full bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center mb-4">
          <Icon size={20} className="text-brand-500" strokeWidth={2} />
        </div>
      )}
      <h3 className="font-display text-lg text-ink dark:text-ink-inverted mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-ink-soft dark:text-ink-faint max-w-sm mb-4">{description}</p>
      )}
      {action}
    </div>
  )
}
