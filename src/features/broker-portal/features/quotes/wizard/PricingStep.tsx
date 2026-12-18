import { memberPricingGroups } from '../model/memberPricing'
import { BenefitsEditor } from './components/PricingWorkspace/BenefitsEditor'
import { PricingSuggestions } from './components/PricingWorkspace/PricingSuggestions'
import { PricingTotals } from './components/PricingWorkspace/PricingTotals'
import { PricingConfiguratorHeader } from './components/PricingWorkspace/PricingConfiguratorHeader'
import { PricingContributions } from './components/PricingWorkspace/PricingContributions'
import { PricingRates } from './components/PricingWorkspace/PricingRates'
import styles from './components/PricingWorkspace/styles/pricing.css?inline'
import planStyles from './components/PlanDeck/styles/plans.css?inline'
import { PlanCard } from './components/PlanDeck/PlanCard'
import { Alert, Badge } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from '../../../components/icons'
import { calculatePricing } from '../../../model/pricing'
import { formatAed, formatDate, formatPercent } from '../../../lib/formatters'
import * as React from 'react'
import { createBenefits, formatTpa, getPlan } from '../../../data/planCatalog'
import { optionalBenefitPlans, quoteAddOns } from '../../../data/optionalPlans'
import type { QuoteDraft, QuoteStepProps } from '../../../model/types'

export {
  ContributionBreakdown,
  PricingBreakdown,
} from './components/PricingWorkspace/PricingTables'

export function PricingNumberField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string | number
  onChange: (value: string) => void
}) {
  return (
    <label className="block text-caption font-medium">
      {label}
      <input
        type="number"
        min={0}
        value={value}
        onChange={(a) => onChange(a.target.value)}
        placeholder="e.g. 9000"
        className="wf-input mt-1 w-48"
      />
    </label>
  )
}
export function OptionalBenefits({
  line,
  d,
  update,
}: {
  line: string
  d: QuoteDraft
  update: QuoteStepProps['update']
}) {
  if (line === 'Group life')
    return (
      <div className="space-y-4">
        <style>{planStyles}</style>
        <Alert type="info" title="Indicative Only">
          {
            'Group life is quoted separately by underwriting and isn’t included in the medical premium in this prototype.'
          }
        </Alert>
        <div className="plan-deck-grid">
          {quoteAddOns.map((l) => {
            const c = d.lifeOption === l.v
            return (
              <PlanCard
                key={l.v}
                plan={{ name: l.name, tpaLabel: 'Group Life', tier: 'Add-on' }}
                selected={c}
                description={l.desc}
                specs={[
                  ['Benefit', l.v],
                  ['Premium', 'Priced by underwriting'],
                ]}
                footer={
                  <Button
                    size="sm"
                    variant={c ? 'primary' : 'secondary'}
                    icon={c ? CheckIcon : undefined}
                    aria-pressed={c}
                    onClick={() => update({ lifeOption: c ? null : l.v })}
                  >
                    {c ? 'Selected' : 'Select'}
                  </Button>
                }
              />
            )
          })}
        </div>
      </div>
    )
  const a = optionalBenefitPlans[line as keyof typeof optionalBenefitPlans]
  if (!a) return null
  const s = () =>
    calculatePricing(
      {
        ...d,
        categories: d.categories.map((l) => ({
          ...l,
          benefits: { ...l.benefits, [a.benefit]: 'Not covered' },
        })),
      },
      d.census,
    ).monthly
  const i = d.census.length ? s() : 0
  return (
    <div className="space-y-4">
      <style>{planStyles}</style>
      <p className="text-muted">
        {line}
        {
          ' is added to every category’s medical plan. Select one or more plans to compare, then apply one to each category.'
        }
      </p>
      <div className="plan-deck-grid">
        {a.plans.map((l) => {
          const c = d.categories.filter((d) => d.benefits[a.benefit] === l.v).map((d) => d.letter)
          const o = d.census.length
            ? calculatePricing(
                {
                  ...d,
                  categories: d.categories.map((d) => ({
                    ...d,
                    benefits: { ...d.benefits, [a.benefit]: l.v },
                  })),
                },
                d.census,
              ).monthly - i
            : null
          return (
            <PlanCard
              key={l.v}
              plan={{ name: l.name, tpaLabel: line, tier: 'Add-on' }}
              badges={
                c.length > 0 && (
                  <Badge tone="info">
                    {'Category '}
                    {c.join(', ')}
                  </Badge>
                )
              }
              selected={c.length > 0}
              description={l.desc}
              specs={[
                ['Cover', l.v],
                ['Adds about', o != null ? `${formatAed(o, { dp: 0 })} / month` : '—'],
              ]}
              footer={
                <div className="flex flex-wrap gap-2">
                  {d.categories.map((d) => {
                    const u = d.benefits[a.benefit] === l.v
                    return (
                      <Button
                        key={d.letter}
                        size="sm"
                        variant={u ? 'primary' : 'secondary'}
                        icon={u ? CheckIcon : undefined}
                        aria-pressed={u}
                        onClick={() =>
                          update((m) => ({
                            ...m,
                            categories: m.categories.map((f) =>
                              f.letter === d.letter
                                ? {
                                    ...f,
                                    benefits: {
                                      ...f.benefits,
                                      [a.benefit]: u ? 'Not covered' : l.v,
                                    },
                                  }
                                : f,
                            ),
                          }))
                        }
                      >
                        {'Category '}
                        {d.letter}
                      </Button>
                    )
                  })}
                </div>
              }
            />
          )
        })}
      </div>
    </div>
  )
}
export function PricingStep({
  draft,
  update,
  footer,
  insightsCollapsed = false,
  onToggleInsights,
}: QuoteStepProps & {
  footer?: React.ReactNode
  insightsCollapsed?: boolean
  onToggleInsights?: () => void
}) {
  const [letter, setLetter] = React.useState(draft.categories[0]?.letter ?? 'A')
  const [section, setSection] = React.useState('benefits')
  const [revision, setRevision] = React.useState(0)
  const { pricing, calculatedAt } = React.useMemo(
    () => ({
      pricing: calculatePricing(draft, draft.census),
      calculatedAt: new Date(),
    }),
    [draft, revision],
  )
  const category = draft.categories.find((item) => item.letter === letter) ?? draft.categories[0]
  if (!category)
    return (
      <div className="quote-wizard-main-column">
        <Alert type="warning" title="Add a quote category to calculate pricing" />
        {footer}
      </div>
    )

  const plan = getPlan(category.planId)
  const pricedCategory = pricing.categories.find((item) => item.letter === category.letter)
  const groups = memberPricingGroups(pricing, draft.dependantContribution)
  const employeeCount = groups[0]?.count ?? 0
  const dependantCount = pricing.members - employeeCount
  const employerTotal = groups.reduce((total, group) => total + group.employer, 0)
  const money = (value: number) => formatAed(value, { dp: 0 })

  function updateCategory(change: (item: typeof category) => typeof category) {
    update((current) => ({
      ...current,
      categories: current.categories.map((item) =>
        item.letter === category.letter ? change(item) : item,
      ),
    }))
  }

  return (
    <div className="pricing-workspace">
      <style>{styles}</style>
      <dl className="pricing-kpis" aria-label="Live quote summary">
        <div className="pricing-surface pricing-kpi is-total">
          <dt>Total annual (incl. VAT)</dt>
          <dd>{money(pricing.total)}</dd>
          <small>
            {money(pricing.monthly)} / month · incl. {money(pricing.icpFee)} ICP
          </small>
        </div>
        <div className="pricing-surface pricing-kpi">
          <dt>Employer cost (annual)</dt>
          <dd>{money(employerTotal)}</dd>
          <small>
            {employeeCount} employees · {dependantCount} dependants · before fees and VAT
          </small>
        </div>
        <div className="pricing-surface pricing-kpi">
          <dt>Medical premium</dt>
          <dd>{money(pricing.premium)}</dd>
          <small>
            Category {category.letter} loading: {formatPercent(pricedCategory?.load ?? 0, 1)} ·{' '}
            {pricing.members} lives
          </small>
        </div>
        <div className="pricing-surface pricing-kpi is-plan">
          <dt>Active plan · Category {category.letter}</dt>
          <dd>{plan ? `${formatTpa(plan.tpa)} · ${plan.name}` : 'No plan selected'}</dd>
          <small>
            {category.emirate} · Eff. {formatDate(draft.startDate)} · {pricing.mafCount} MAF
            required
          </small>
        </div>
      </dl>
      <div className="pricing-insights-control">
        <span>AI summary and pricing breakdown</span>
        <Button
          size="sm"
          variant="secondary"
          icon={insightsCollapsed ? ChevronLeftIcon : ChevronRightIcon}
          aria-expanded={!insightsCollapsed}
          aria-controls="pricing-context-panel"
          onClick={onToggleInsights}
        >
          {insightsCollapsed
            ? 'Show AI summary and pricing breakdown'
            : 'Hide AI summary and pricing breakdown'}
        </Button>
      </div>
      <div className={`pricing-layout${insightsCollapsed ? ' is-context-collapsed' : ''}`}>
        <div className="pricing-editor">
          <section
            className="pricing-surface pricing-settings"
            aria-label="Plan configuration workspace"
          >
            <PricingConfiguratorHeader
              categories={draft.categories.map((item) => item.letter)}
              category={category.letter}
              section={section}
              calculatedAt={calculatedAt}
              onCategory={setLetter}
              onSection={setSection}
              onRecalculate={() => setRevision((value) => value + 1)}
              onReset={() =>
                updateCategory((item) => ({ ...item, benefits: createBenefits(), optional: {} }))
              }
            />
            <div className="pricing-pane" role="tabpanel" aria-labelledby={`tab-${section}`}>
              {section === 'benefits' && (
                <BenefitsEditor
                  category={category}
                  onBenefit={(id, value) =>
                    updateCategory((item) => ({
                      ...item,
                      benefits: { ...item.benefits, [id]: value },
                    }))
                  }
                  onRider={(id, enabled) =>
                    updateCategory((item) => ({
                      ...item,
                      optional: { ...item.optional, [id]: enabled },
                    }))
                  }
                />
              )}
              {section === 'contributions' && (
                <PricingContributions
                  draft={draft}
                  pricing={pricing}
                  letter={category.letter}
                  update={update}
                />
              )}
              {section === 'rates' && (
                <PricingRates draft={draft} pricing={pricing} category={category} />
              )}
            </div>
          </section>
          {footer}
        </div>
        <aside
          id="pricing-context-panel"
          className="pricing-rail pricing-context-panel"
          aria-label="Pricing suggestions and live breakdown"
          aria-hidden={insightsCollapsed}
          inert={insightsCollapsed}
        >
          <PricingSuggestions
            pricing={pricing}
            draft={draft}
            update={update}
            onCategory={(next) => {
              setLetter(next)
              setSection('benefits')
            }}
          />
          <PricingTotals pricing={pricing} draft={draft} category={category.letter} />
        </aside>
      </div>
    </div>
  )
}
