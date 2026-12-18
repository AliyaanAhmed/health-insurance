import { Fragment, useState } from 'react'
import {
  ArrowLeftIcon, ArrowRightIcon, CheckIcon, CloseIcon, CopyIcon, PlusIcon, RefreshCwIcon,
  SparklesIcon, ThumbsDownIcon, ThumbsUpIcon, UploadIcon,
} from '../../../../../components/icons'
import { ChoiceDropdown } from '../../../../../components/shared/ChoiceDropdown/ChoiceDropdown'
import { Button } from '../../../../../components/ui/Button'
import { Toggle } from '../../../../../components/ui/Fields'
import { useToast } from '../../../../../components/ui/ToastProvider'
import { createBenefits, formatTpa, plans } from '../../../../../data/planCatalog'
import { formatAed } from '../../../../../lib/formatters'
import { calculatePricing } from '../../../../../model/pricing'
import type { QuoteCategory, QuoteDraft } from '../../../../../model/types'
import { useBroker } from '../../../../../state/BrokerProvider'
import { comparePlans } from '../../../model/aiSuggestions'
import type { CustomPlan } from '../../../../plans/model/customPlan'
import styles from './styles/plan-comparison.css?inline'

type Plan = (typeof plans)[number]
type ComparablePlan = Plan | CustomPlan
const isUpload = (plan: ComparablePlan): plan is CustomPlan => 'tpaLabel' in plan
const providerOf = (plan: ComparablePlan) => isUpload(plan) ? plan.tpaLabel : formatTpa(plan.tpa)
const money = (value: number) => formatAed(value, { dp: 0 })
const nameOf = (plan: ComparablePlan) => `${providerOf(plan)} ${plan.name}`
const defaults = createBenefits()
const groups: { title: string; rows: [string, (plan: ComparablePlan) => string][] }[] = [
  { title: 'Core coverage', rows: [
    ['Line', (plan) => isUpload(plan) ? plan.line : 'Medical'],
    ['Tier', (plan) => plan.tier],
    ['Medical network', (plan) => plan.network],
    ['Annual limit', (plan) => plan.aal ? money(plan.aal) : '—'],
    ['Territorial scope', (plan) => plan.scope],
    ['Room type', (plan) => plan.room],
    ['Emirates covered', (plan) => plan.emirates.join(', ')],
  ] },
  { title: 'Out-patient & pharmacy', rows: [
    ['OP deductible', (plan) => plan.opDeductible],
    ['Prescribed drugs limit', (plan) => isUpload(plan) ? '—' : defaults.drugsLimit],
    ['Prescribed drugs co-pay', (plan) => isUpload(plan) ? '—' : defaults.drugsCopay],
    ['Diagnostics co-pay', (plan) => isUpload(plan) ? '—' : defaults.diagCopay],
  ] },
  { title: 'Maternity & extras', rows: [
    ['In-patient maternity', (plan) => isUpload(plan) ? '—' : defaults.maternity],
    ['Dental', (plan) => isUpload(plan) ? '—' : defaults.dental],
    ['Optical', (plan) => isUpload(plan) ? '—' : defaults.optical],
  ] },
]
const summaryFocus = ['Cost & coverage trade-offs', 'Network & geographic scope', 'Out-patient & maternity']

export function PlanComparisonPage({
  draft, category, uploads = [], planIds, onChangePlans, onSelect, onBack, onContinue,
}: {
  draft?: QuoteDraft
  category?: QuoteCategory
  uploads?: readonly CustomPlan[]
  planIds: readonly string[]
  onChangePlans: (ids: string[]) => void
  onSelect?: (plan: Plan) => void
  onBack: () => void
  onContinue?: () => void
}) {
  const { aiPrefs, logAudit } = useBroker()
  const notify = useToast()
  const [differentOnly, setDifferentOnly] = useState(false)
  const [focus, setFocus] = useState(0)
  const [generatedAt, setGeneratedAt] = useState(() => new Date())
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null)
  const members = draft?.census.filter((member) => member.category === category?.letter).length ?? 0
  const catalog: ComparablePlan[] = [...plans, ...uploads]
  const compared = planIds.flatMap((id) => catalog.filter((plan) => plan.id === id))
  const available = catalog.filter((plan) => !planIds.includes(plan.id) &&
    (isUpload(plan) || !category || plan.emirates.includes(category.emirate)))
  const includesUploads = compared.some(isUpload)
  const optionCounts = new Map<string, number>()
  const options = available.map((plan) => {
    const name = isUpload(plan) ? `${nameOf(plan)} (My plans)` : nameOf(plan)
    const count = (optionCounts.get(name) ?? 0) + 1
    optionCounts.set(name, count)
    return { plan, label: count === 1 ? name : `${name} (${count})` }
  })
  const premiums: Record<string, number> = draft && category ? Object.fromEntries(compared.filter((plan) => !isUpload(plan)).map((plan) => [
    plan.id,
    calculatePricing({
      ...draft,
      categories: [{
        ...category,
        emirate: plan.emirates.includes(category.emirate) ? category.emirate : plan.emirates[0],
        planId: plan.id,
        benefits: defaults,
        optional: {},
      }],
    }, draft.census).categories[0]?.premium ?? 0,
  ])) : {}
  const cheapest = members ? compared.filter((plan) => premiums[plan.id] > 0).sort((a, b) => premiums[a.id] - premiums[b.id])[0] : null
  const highest = [...compared].sort((a, b) => b.aal - a.aal)[0]
  const selected = plans.find((plan) => category?.planId === plan.id)
  const baseSummary = members && !includesUploads
    ? comparePlans(compared.map((plan) => plan.id), premiums)
    : compared.map((plan) => `${nameOf(plan)} covers ${plan.scope} with ${plan.aal ? `an annual limit of ${money(plan.aal)}` : 'no annual limit provided'}.`)
  const summary = focus === 0 ? baseSummary : focus === 1
    ? compared.map((plan) => `${nameOf(plan)} uses ${plan.network} and covers ${plan.scope}.`)
    : compared.map((plan) => `${nameOf(plan)} has an out-patient deductible of ${plan.opDeductible}${isUpload(plan) ? '' : ` and default in-patient maternity cover of ${defaults.maternity}`}.`)
  const visibleGroups = groups
    .map((group) => ({
      ...group,
      rows: group.rows.filter(([, read]) => !differentOnly || new Set(compared.map(read)).size > 1),
    }))
    .filter((group) => group.rows.length > 0)

  function addPlan(label: string) {
    const plan = options.find((item) => item.label === label)?.plan
    if (!plan) return
    const swapping = compared.length >= 4
    const ids = compared.map((item) => item.id)
    onChangePlans([...(swapping ? ids.slice(0, 3) : ids), plan.id])
    if (swapping) notify('Replaced the fourth plan')
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary.join('\n'))
      notify('Comparison summary copied')
    } catch {
      notify('Could not copy the comparison summary', 'error')
    }
  }

  function selectButton(plan: ComparablePlan) {
    if (!category || !onSelect || isUpload(plan)) return null
    const isSelected = selected?.id === plan.id
    return (
      <Button size="sm" variant={isSelected ? 'primary' : 'secondary'}
        icon={isSelected ? CheckIcon : undefined} aria-pressed={isSelected} onClick={() => onSelect(plan)}>
        {isSelected ? 'Selected for' : 'Select for'} {category.letter}
      </Button>
    )
  }

  return (
    <section className="plan-comparison" aria-label="Compare plans">
      <style>{styles}</style>
      <header className="compare-header">
        <div className="compare-heading">
          <Button size="sm" variant="secondary" icon={ArrowLeftIcon} onClick={onBack}>Back to Plans</Button>
          <div>
            <p className="compare-eyebrow">{category ? `${draft?.company || 'Draft quote'} · Category ${category.letter} (${members} lives)` : 'Plans library'}</p>
            <h1>Compare plans</h1>
          </div>
        </div>
        <div className="compare-controls">
          <div className="compare-switch"><Toggle label="Differences only" checked={differentOnly} onChange={setDifferentOnly} /></div>
          <span className="compare-pill">{compared.length} of 4 plans</span>
        </div>
      </header>
      <div className="compare-card compare-slots">
        <div className="compare-controls">
          <span className="compare-eyebrow">Comparing</span>
          {compared.map((plan) => (
            <span className="compare-pill" key={plan.id} data-selected={category?.planId === plan.id}>
              {nameOf(plan)}
              <button type="button" aria-label={`Remove ${nameOf(plan)}`} disabled={compared.length <= 2}
                onClick={() => onChangePlans(planIds.filter((id) => id !== plan.id))}><CloseIcon aria-hidden /></button>
            </span>
          ))}
        </div>
        {available.length > 0 && (
          <ChoiceDropdown label={compared.length >= 4 ? 'Swap fourth plan' : 'Add plan'}
            value="" placeholder={compared.length >= 4 ? 'Swap fourth plan' : 'Add plan'}
            options={options.map(({ label }) => label)} onChange={addPlan} icon={<PlusIcon aria-hidden />} hideLabel />
        )}
      </div>
      {aiPrefs.plans !== false && compared.length > 1 && (
        <section className="census-ai-summary compare-ai" aria-label="AI comparison summary">
          <div className="compare-ai-heading">
            <div className="compare-controls"><span className="compare-pill"><SparklesIcon aria-hidden /> AI Summary</span><h2>Key Differences in Plain Words</h2></div>
            <div className="compare-controls">
              <Button size="sm" variant="secondary" icon={RefreshCwIcon} onClick={() => {
                setFocus((value) => (value + 1) % summaryFocus.length)
                setGeneratedAt(new Date())
                setFeedback(null)
              }}>Regenerate</Button>
              <Button size="sm" variant="secondary" icon={CopyIcon} onClick={() => void copySummary()}>Copy</Button>
              {(['up', 'down'] as const).map((value) => (
                <Button key={value} size="sm" variant="secondary" icon={value === 'up' ? ThumbsUpIcon : ThumbsDownIcon}
                  aria-label={value === 'up' ? 'Helpful summary' : 'Unhelpful summary'} aria-pressed={feedback === value}
                  onClick={() => {
                    setFeedback(value)
                    logAudit({ action: `Rated plan comparison summary: ${value === 'up' ? 'helpful' : 'unhelpful'}`, ai: true })
                    notify('Feedback saved')
                  }} />
              ))}
            </div>
          </div>
          <ul aria-live="polite">{summary.map((item) => <li key={item}>{item}</li>)}</ul>
          <div className="compare-ai-foot"><span>AI-generated · Review before use · {generatedAt.toLocaleString()}</span><strong>Focus: {summaryFocus[focus]}</strong></div>
        </section>
      )}
      {compared.length ? (
        <section className="compare-card compare-matrix" aria-label="Plan comparison matrix">
          <div className="compare-scroll" tabIndex={0} role="region" aria-label="Side-by-side plan costs and coverage">
            <table style={{ minWidth: 170 + compared.length * 175 }}>
              <thead><tr>
                <th scope="col"><span className="compare-eyebrow">Plan overview</span><span className="compare-subtitle">{category ? `Category ${category.letter} · ${members} lives` : 'Coverage details'}</span></th>
                {compared.map((plan) => (
                  <th key={plan.id} scope="col" data-selected={selected?.id === plan.id} data-uploaded={isUpload(plan) || undefined}>
                    <div className="compare-plan-head">
                      {isUpload(plan) && <span className="compare-uploaded-label"><UploadIcon aria-hidden />My uploaded plan</span>}
                      <span className="compare-eyebrow">{providerOf(plan)}</span>
                      <strong>{plan.name}</strong>
                      {category && <span className="compare-price">{members && !isUpload(plan) ? money(premiums[plan.id]) : '—'}</span>}
                      {category && <small>{isUpload(plan) ? 'Premium unavailable' : members ? `${money(premiums[plan.id] / members)} / member / year` : 'No members in this category'}</small>}
                      {cheapest?.id === plan.id && <span className="compare-pill">Lowest cost</span>}
                      {highest?.id === plan.id && <span className="compare-pill">Highest limit</span>}
                      {selectButton(plan)}
                    </div>
                  </th>
                ))}
              </tr></thead>
              <tbody>
                {visibleGroups.map(({ title, rows }) => <Fragment key={title}>
                  <tr className="compare-group"><th colSpan={compared.length + 1}>{title}</th></tr>
                  {rows.map(([label, read]) => {
                    const differs = new Set(compared.map(read)).size > 1
                    return <tr key={label}>
                      <th scope="row">{label}{differs && <span className="compare-difference" title="Differs across plans" aria-hidden />}</th>
                      {compared.map((plan) => <td key={plan.id} data-selected={selected?.id === plan.id} data-uploaded={isUpload(plan) || undefined}>{read(plan)}</td>)}
                    </tr>
                  })}
                </Fragment>)}
                {!visibleGroups.length && <tr><td colSpan={compared.length + 1}>The selected plans have the same coverage details.</td></tr>}
              </tbody>
              {category && <tfoot><tr><th scope="row">Est. monthly · Category {category.letter}</th>
                {compared.map((plan) => (
                  <td key={plan.id} data-selected={selected?.id === plan.id} data-uploaded={isUpload(plan) || undefined}>
                    <div className="compare-plan-head">
                      <strong>{members && !isUpload(plan) ? `${money(premiums[plan.id] / 12)} / mo` : '—'}</strong>
                      {selectButton(plan)}
                    </div>
                  </td>
                ))}
              </tr></tfoot>}
            </table>
          </div>
        </section>
      ) : <p className="compare-card compare-empty">Go back to the plan deck and choose plans to compare.</p>}
      <footer className="compare-card compare-footer">
        <Button size="sm" variant="secondary" icon={ArrowLeftIcon} onClick={onBack}>Back to Plans</Button>
        {category && onContinue && <div className="compare-controls">
          <span>Selected for Category {category.letter}: <strong>{selected ? nameOf(selected) : '—'}</strong></span>
          <Button size="sm" iconRight={ArrowRightIcon} onClick={onContinue}>Continue to Benefits</Button>
        </div>}
      </footer>
    </section>
  )
}
