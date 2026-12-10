import { Button } from '../../../../../components/ui/Button'
import { SparklesIcon } from '../../../../../components/icons'
import { useToast } from '../../../../../components/ui/ToastProvider'
import type { QuoteStepProps } from '../../../../../model/types'
import { useBroker } from '../../../../../state/BrokerProvider'
import { suggestCensusFixes } from '../../../model/aiSuggestions'

export function CensusFixes({ draft, update }: QuoteStepProps) {
  const { aiPrefs, logAudit } = useBroker()
  const notify = useToast()
  if (!draft.censusFile || aiPrefs.census === false) return null

  const { fixes, unfixable } = suggestCensusFixes(draft.census, draft.categoryCount)
  if (!fixes.length && !unfixable.length) return null

  function applyFixes(selected: typeof fixes) {
    update((current) => ({
      ...current,
      census: current.census.map((row) =>
        selected.reduce(
          (member, fix) =>
            member.id === fix.rowId && member[fix.field] === fix.from
              ? { ...member, [fix.field]: fix.to }
              : member,
          row,
        ),
      ),
    }))
    logAudit({ action: `Applied ${selected.length} census fixes`, ai: true })
    notify(selected.length === 1 ? 'Census fix applied' : `${selected.length} census fixes applied`)
  }

  return (
    <section className="census-ai-card census-file-fixes" aria-label="Suggested census fixes">
      <header className="census-card-line">
        <span className="census-ai-badge census-grow"><SparklesIcon aria-hidden /> Census suggestions</span>
        {fixes.length > 1 && (
          <Button size="sm" onClick={() => applyFixes(fixes)}>Apply all ({fixes.length})</Button>
        )}
      </header>
      <ul>
        {fixes.map((fix) => (
          <li key={fix.id}>
            <div>
              <strong>{fix.label}</strong>
              <span>{fix.why}</span>
            </div>
            <Button size="sm" variant="secondary" onClick={() => applyFixes([fix])}>Apply</Button>
          </li>
        ))}
        {unfixable.map((issue) => (
          <li key={issue.rowId}>
            <div><strong>{issue.label}</strong><span>{issue.action}</span></div>
          </li>
        ))}
      </ul>
    </section>
  )
}
