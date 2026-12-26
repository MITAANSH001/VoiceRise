import Card from './Card.jsx'

export default function AnalysisResults({ analysis }) {
  const fillerBreakdown = Object.entries(analysis.fillers.breakdown)
    .map(([word, count]) => `${word}: ${count}`)
    .join(', ')

  return (
    <Card className="p-5 mt-6 animate-fadeUp" aria-live="polite">
      <h2 className="font-display text-lg text-ink dark:text-ink-inverted mb-4">
        Speech analysis
      </h2>

      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div>
          <dt className="text-xs text-ink-faint">Pace</dt>
          <dd className="font-medium text-ink dark:text-ink-inverted">{analysis.wpm} WPM</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-faint">Words</dt>
          <dd className="font-medium text-ink dark:text-ink-inverted">{analysis.word_count}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-faint">Fillers</dt>
          <dd className="font-medium text-ink dark:text-ink-inverted">
            {analysis.fillers.total} ({analysis.fillers.per_minute}/min)
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink-faint">Clarity confidence</dt>
          <dd className="font-medium text-ink dark:text-ink-inverted">{analysis.clarity_score}%</dd>
        </div>
      </dl>

      <p className="text-xs text-ink-faint mb-3">
        Clarity is a transcription-confidence proxy, not a pronunciation score.
      </p>
      <p className="text-sm text-ink-soft dark:text-ink-faint mb-4">
        <span className="font-medium">Transcript:</span> {analysis.transcript}
      </p>
      <p className="text-sm text-ink-soft dark:text-ink-faint mb-4">
        {analysis.pauses.count} long pauses · longest {analysis.pauses.longest_seconds}s
        {fillerBreakdown ? ` · Fillers: ${fillerBreakdown}` : ''}
      </p>

      {analysis.repeated_words.length > 0 && (
        <p className="text-sm text-ink-soft dark:text-ink-faint mb-4">
          Repeated words: {analysis.repeated_words.map(({ word, count }) => `${word} (${count})`).join(', ')}
        </p>
      )}

      <ul className="space-y-2">
        {analysis.feedback.map((item, index) => (
          <li
            key={`${item.type}-${index}`}
            className={item.type === 'positive' ? 'text-sm text-brand-600 dark:text-brand-300' : 'text-sm text-ink-soft dark:text-ink-faint'}
          >
            {item.message}
          </li>
        ))}
      </ul>
    </Card>
  )
}
