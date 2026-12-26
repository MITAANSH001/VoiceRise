export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
      <div>
        {eyebrow && (
          <p className="text-sm text-brand-500 font-medium mb-1">{eyebrow}</p>
        )}
        <h1 className="text-2xl sm:text-3xl font-display font-medium text-ink dark:text-ink-inverted">
          {title}
        </h1>
        {description && (
          <p className="text-ink-soft dark:text-ink-faint mt-1.5 max-w-xl">{description}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
