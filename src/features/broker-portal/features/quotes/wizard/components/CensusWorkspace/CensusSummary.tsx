import { useState } from 'react'
import { CopyIcon, RefreshCwIcon, SparklesIcon } from '../../../../../components/icons'
import { useToast } from '../../../../../components/ui/ToastProvider'
import { minimumMembers } from '../../../../../data/planCatalog'
import { summarizeCensus } from '../../../../../model/census'
import type { QuoteDraft } from '../../../../../model/types'
import { summarizeCensusForAi } from '../../../model/aiSuggestions'

export function CensusSummary({ draft }: { draft: QuoteDraft }) {
  const notify = useToast()
  const [revision, setRevision] = useState(0)
  if (!draft.census.length) return null

  const stats = summarizeCensus(draft.census, draft.startDate)
  const employees = stats.relation.Employee ?? 0
  const categories = Object.entries(stats.category)
    .map(([category, count]) => `${category === '—' ? 'Unassigned' : `Cat ${category}`}: ${count}`)
    .join(' · ')
  const { headline, bullets } = summarizeCensusForAi(draft.census, draft.startDate) ?? {
    headline: `${stats.total} lives · ${employees} employees · ${stats.total - employees} dependants`,
    bullets: [
      `Gender split: ${stats.gender.Male ?? 0} Male / ${stats.gender.Female ?? 0} Female`,
      `Average age: ${stats.avgAge.toFixed(1)}`,
      categories,
      ...(stats.total < minimumMembers ? [`MAF notice: group is under ${minimumMembers} lives.`] : []),
      ...(stats.over60 ? [`MAF notice: ${stats.over60} over age 60.`] : []),
    ],
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText([headline, ...bullets].join('\n'))
      notify('Census summary copied')
    } catch {
      notify('Could not copy the census summary', 'error')
    }
  }

  return (
    <section className="census-ai-summary" aria-label="Census summary">
      <header>
        <span className="census-ai-badge"><SparklesIcon aria-hidden /> AI summary</span>
        <div>
          <button type="button" aria-label="Regenerate summary" title="Regenerate" onClick={() => setRevision((value) => value + 1)}><RefreshCwIcon aria-hidden /></button>
          <button type="button" aria-label="Copy summary" title="Copy" onClick={() => void copySummary()}><CopyIcon aria-hidden /></button>
        </div>
      </header>
      <div key={revision} aria-live="polite">
        <span className="sr-only">{revision > 0 ? 'Summary refreshed' : ''}</span>
        <h2>Census summary</h2>
        <p>{headline}</p>
        <ul>{bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
      </div>
    </section>
  )
}
