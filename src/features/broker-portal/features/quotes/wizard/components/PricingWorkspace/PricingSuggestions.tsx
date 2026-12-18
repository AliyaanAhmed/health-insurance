import { useId, useState } from 'react'
import { CheckIcon, ChevronDownIcon, SparklesIcon } from '../../../../../components/icons'
import { Button } from '../../../../../components/ui/Button'
import { TextInput } from '../../../../../components/ui/Fields'
import { useToast } from '../../../../../components/ui/ToastProvider'
import { formatAed } from '../../../../../lib/formatters'
import type { QuoteDraft, UpdateQuoteDraft } from '../../../../../model/types'
import { useBroker } from '../../../../../state/BrokerProvider'
import { flagPremium, forecastDependants, suggestBenefitFixes } from '../../../model/aiSuggestions'
import type { QuotePricing } from '../../../model/memberPricing'

type Suggestion = {
  id: string
  title: string
  text: string
  why: string
  action?: { label: string; run: () => void }
}

export function PricingSuggestions({
  pricing,
  draft,
  update,
  onCategory,
}: {
  pricing: QuotePricing
  draft: QuoteDraft
  update: UpdateQuoteDraft
  onCategory: (letter: string) => void
}) {
  const { aiPrefs, logAudit } = useBroker()
  const notify = useToast()
  const panelId = useId()
  const [expanded, setExpanded] = useState(false)
  const [dismissed, setDismissed] = useState<string[]>([])
  const [budget, setBudget] = useState(draft.aiSettings?.dependantBudget ?? '12000')
  if (aiPrefs.pricing === false || !pricing.members || !pricing.premium) return null

  const contribution = forecastDependants(draft, pricing, Number(budget) || 0)
  const benchmark = flagPremium(pricing)
  const suggestions: Suggestion[] = [
    {
      id: `benchmark-${benchmark.level}`,
      title:
        benchmark.level === 'ok' ? 'Pricing looks normal' : 'Pricing outside the expected range',
      text: benchmark.text,
      why: benchmark.why,
    },
  ]

  if (contribution) {
    const current = draft.dependantContribution
    const alreadyApplied = current?.mode === '%' && current.value === contribution.share
    suggestions.push({
      id: `contribution-${contribution.share}`,
      title: 'Contribution strategy',
      text: contribution.text,
      why: contribution.why,
      action: alreadyApplied
        ? undefined
        : {
            label: contribution.share
              ? `Apply ${contribution.share}% employee share`
              : 'Apply employer-paid share',
            run: () => update({ dependantContribution: { mode: '%', value: contribution.share } }),
          },
    })
  }

  for (const fix of suggestBenefitFixes(draft, pricing)) {
    suggestions.push({
      id: fix.id,
      title: `Save about ${formatAed(fix.save / 12, { dp: 0 })} per month`,
      text: fix.text,
      why: fix.why,
      action: {
        label: 'Apply and recalculate',
        run: () => {
          onCategory(fix.letter)
          update((current) => ({
            ...current,
            categories: current.categories.map((category) =>
              category.letter === fix.letter
                ? { ...category, benefits: { ...category.benefits, [fix.benefit]: fix.to } }
                : category,
            ),
          }))
        },
      },
    })
  }

  const visible = suggestions.filter((item) => !dismissed.includes(item.id))
  const remaining = Math.max(0, visible.length - 1)

  function renderSuggestion(item: Suggestion) {
    return (
      <article className="pricing-suggestion" key={item.id}>
        <div className="pricing-card-heading">
          <h3>{item.title}</h3>
          <Button size="sm" variant="link" onClick={() => setDismissed((ids) => [...ids, item.id])}>
            Dismiss
          </Button>
        </div>
        <p>{item.text}</p>
        {item.id.startsWith('contribution-') && (
          <TextInput
            type="number"
            min={0}
            step={500}
            label="Budget per employee (AED / year)"
            value={budget}
            onChange={(event) => { const value = event.target.value; setBudget(value); update((current) => ({ ...current, aiSettings: { ...current.aiSettings, dependantBudget: value } })) }}
          />
        )}
        <details>
          <summary>Why?</summary>
          <p>{item.why}</p>
        </details>
        {item.action && (
          <Button
            size="sm"
            icon={CheckIcon}
            onClick={() => {
              item.action?.run()
              logAudit({ action: `Applied pricing suggestion: ${item.title}`, ai: true })
              notify('Suggestion applied. Pricing updated.')
            }}
          >
            {item.action.label}
          </Button>
        )}
      </article>
    )
  }

  return (
    <section className="census-ai-summary pricing-suggestions" aria-label="AI pricing suggestions">
      <div className="pricing-card-heading">
        <div>
          <span className="pricing-tag">
            <SparklesIcon aria-hidden /> AI suggestion
          </span>
          <h2>Pricing Suggestions</h2>
        </div>
        {remaining > 0 && (
          <button
            className="pricing-expand"
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setExpanded((open) => !open)}
          >
            {expanded ? 'Show less' : `${remaining} more`}
            <ChevronDownIcon aria-hidden />
          </button>
        )}
      </div>
      {visible[0] ? renderSuggestion(visible[0]) : <p>No active suggestions.</p>}
      {remaining > 0 && (
        <div
          className="pricing-extra-suggestions"
          id={panelId}
          data-expanded={expanded}
          inert={!expanded}
        >
          <div>{visible.slice(1).map(renderSuggestion)}</div>
        </div>
      )}
      {dismissed.length > 0 && (
        <Button size="sm" variant="link" onClick={() => setDismissed([])}>
          Restore dismissed suggestions
        </Button>
      )}
    </section>
  )
}
