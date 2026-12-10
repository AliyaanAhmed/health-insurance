export function CensusValidationCounts({
  total,
  errors,
  warnings,
  revealed,
}: {
  total: number
  errors: number
  warnings: number
  revealed: boolean
}) {
  if (!total) return null
  const counts = [
    { label: 'Total rows', value: total, tone: 'neutral' },
    { label: 'Valid rows', value: total - errors, tone: 'valid' },
    { label: 'Rows with errors', value: errors, tone: errors ? 'error' : 'neutral' },
    { label: 'Warnings', value: warnings, tone: warnings ? 'warning' : 'neutral' },
  ]

  return (
    <dl className="census-validation-counts" aria-label="Validation counts">
      {counts.map(({ label, value, tone }, index) => (
        <div key={label} className={`census-validation-count is-${revealed ? tone : 'neutral'}`}>
          <dt>{label}</dt>
          <dd>{index === 0 || revealed ? value : <span aria-label="Pending validation">—</span>}</dd>
        </div>
      ))}
    </dl>
  )
}
