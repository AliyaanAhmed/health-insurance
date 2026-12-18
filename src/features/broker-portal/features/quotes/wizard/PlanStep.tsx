import { estimateMedicalPlan } from '../../../model/quotePlans'
import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  benefitOptions,
  emirates,
  formatTpa,
  getPlan,
  planTiers,
  plans,
} from '../../../data/planCatalog'
import { formatAed } from '../../../lib/formatters'
import type { QuoteCategory, QuoteStepProps } from '../../../model/types'
import { useBroker } from '../../../state/BrokerProvider'
import {
  CheckIcon,
  CloseIcon,
  CloudUploadIcon,
  FaceSlightlySmilingIcon,
  GlassesIcon,
  HeartPulseIcon,
  LayoutGridIcon,
  MapIcon,
  PlusIcon,
  ShieldHalfIcon,
  ShieldIcon,
  ShieldPlusIcon,
  SparklesIcon,
  UmbrellaIcon,
} from '../../../components/icons'
import { aiDisclaimer } from '../../../components/ai/AiFeedback'
import { Button } from '../../../components/ui/Button'
import { Checkbox } from '../../../components/ui/Fields'
import { Alert } from '../../../components/ui/Feedback'
import { Dialog } from '../../../components/ui/Overlay'
import { OptionCard } from '../../../components/ui/PageLayout'
import { useToast } from '../../../components/ui/ToastProvider'
import { ChoiceDropdown } from '../../../components/shared/ChoiceDropdown/ChoiceDropdown'
import { suggestPlans } from '../model/aiSuggestions'
import { OptionalBenefits, PricingNumberField } from './PricingStep'
import { PlanDeck, plansPerPair } from './components/PlanDeck/PlanDeck'
import { PlanCard } from './components/PlanDeck/PlanCard'
import { MyPlans } from '../../plans/components/MyPlans'
import { UploadCustomPlanDialog } from '../../plans/components/UploadCustomPlanDialog'
import type { UploadedPlan } from '../../plans/model/customPlan'
import styles from './components/PlanDeck/styles/plans.css?inline'
import detailsStyles from './components/PlanDeck/styles/plan-details.css?inline'

type Plan = (typeof plans)[number]
const tiers = [
  { value: '', title: 'All Plans', description: 'Every tier', icon: LayoutGridIcon },
  {
    value: 'Comprehensive',
    title: 'Comprehensive',
    description: 'Widest network',
    icon: ShieldPlusIcon,
  },
  { value: 'Enhanced', title: 'Enhanced', description: 'Balanced cover', icon: ShieldIcon },
  { value: 'Basic', title: 'Basic', description: 'Lowest cost', icon: ShieldHalfIcon },
]
const coverageOptions = [
  { id: 'Medical', title: 'Medical', icon: HeartPulseIcon, description: 'Required for SME group cover' },
  { id: 'Dental', title: 'Dental', icon: FaceSlightlySmilingIcon, description: 'Added to each category’s plan' },
  { id: 'Optical', title: 'Optical', icon: GlassesIcon, description: 'Frames, lenses and eye tests' },
  { id: 'Group life', title: 'Group Life', icon: UmbrellaIcon, description: 'Quoted separately by underwriting' },
] as const
const priorities = ['Low cost', 'Broad network', 'Low co-pays']
const money = (value: number) => formatAed(value, { dp: 0 })
const planFeatures: readonly [string, (plan: Plan) => string][] = [
  ['Network', (plan) => plan.network],
  ['Annual Limit', (plan) => money(plan.aal)],
  ['Scope', (plan) => plan.scope],
  ['Room', (plan) => plan.room],
  ['OP Deductible', (plan) => plan.opDeductible],
  ['Drugs Co-pay', () => benefitOptions.find((benefit) => benefit.id === 'drugsCopay')?.def ?? '—'],
]

export function PlanDetails({ plan }: { plan?: Plan | null }) {
  if (!plan) return null
  const features = [
    ['TPA', formatTpa(plan.tpa)],
    ['Plan Tier', plan.tier],
    ...planFeatures
      .filter(([label]) => label !== 'Drugs Co-pay')
      .map(([label, read]) => [label, read(plan)]),
    ['Available In', plan.emirates.join(', ')],
    ...benefitOptions.map((benefit) => [
      benefit.name,
      `${benefit.def} (default) · options: ${benefit.options.map((option) => option.v).join(', ')}`,
    ]),
  ]
  return (
    <>
      <style>{detailsStyles}</style>
      <dl className="plan-details">
        {features.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

export function PlanStep({
  draft,
  update,
  showErrors,
  recommendationsTarget,
  compareIds = [],
  onCompareChange,
  onCompareOpen,
  uploads = [],
  onUploadsChange,
}: QuoteStepProps & {
  recommendationsTarget?: HTMLElement | null
  compareIds?: string[]
  onCompareChange?: (ids: string[]) => void
  onCompareOpen?: (category: string) => void
  uploads?: UploadedPlan[]
  onUploadsChange?: (uploads: UploadedPlan[]) => void
}) {
  const notify = useToast()
  const { aiPrefs } = useBroker()
  const showAi = aiPrefs.plans !== false
  const [categoryLetter, setCategoryLetter] = useState(draft.categories[0]?.letter ?? 'A')
  const [activeLine, setLine] = useState('Medical')
  const [tpa, setTpa] = useState('')
  const [tier, setTier] = useState('')
  const [budget, setBudget] = useState(draft.aiSettings?.planBudget ?? '')
  const [priority, setPriority] = useState(draft.aiSettings?.planPriority ?? 'Low cost')
  const [details, setDetails] = useState<Plan | null>(null)
  const [page, setPage] = useState(0)
  const [view, setView] = useState<'deck' | 'grid'>('deck')
  const [direction, setDirection] = useState<'next' | 'previous'>('next')
  const [highlighted, setHighlighted] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)

  const category =
    draft.categories.find((item) => item.letter === categoryLetter) ?? draft.categories[0]
  const lines = draft.lines?.includes('Medical') ? draft.lines : ['Medical', ...(draft.lines ?? [])]
  const line = lines.includes(activeLine) ? activeLine : 'Medical'
  const memberCount = draft.census.filter((member) => member.category === category?.letter).length
  const selectedCount = draft.categories.filter((item) => item.planId).length
  const budgetLimit = showAi && Number(budget) > 0 ? Number(budget) : null
  const premiums = useMemo(
    () =>
      Object.fromEntries(
        plans.map((plan) => [
          plan.id,
          category ? estimateMedicalPlan(draft, draft.census, category, plan.id)
            : 0,
        ]),
      ),
    [draft, category],
  )
  const recommendation = useMemo(
    () =>
      showAi && category
        ? suggestPlans(draft, category.letter, { budget: budgetLimit, priorities: [priority] })
        : null,
    [showAi, draft, category, budgetLimit, priority],
  )

  if (!category) return <Alert type="warning" title="Add a category before selecting plans" />

  const available = plans.filter(
    (plan) =>
      plan.emirates.includes(category.emirate) &&
      (!tpa || plan.tpa === tpa) &&
      (!tier || plan.tier === tier),
  )
  const perMember = (plan: Plan) => (memberCount ? premiums[plan.id] / memberCount : null)
  const withinBudget = (plan: Plan) => !budgetLimit || (perMember(plan) ?? 0) <= budgetLimit
  const filtered = available.filter(withinBudget)
  const recommendedPlan = getPlan(recommendation?.planId)

  function toggleCoverage(id: string) {
    const enabled = lines.includes(id)
    update((current) => {
      const selected = new Set(['Medical', ...(current.lines ?? [])])
      if (enabled) selected.delete(id)
      else selected.add(id)
      return { ...current, lines: [...selected] }
    })
    if (!enabled) setLine(id)
    else if (line === id) setLine('Medical')
  }

  function editCategory(change: Partial<QuoteCategory>) {
    update((current) => ({
      ...current,
      categories: current.categories.map((item) =>
        item.letter === category.letter ? { ...item, ...change } : item,
      ),
    }))
  }

  function goToPair(next: number) {
    setDirection(next < page ? 'previous' : 'next')
    setPage(next)
  }

  function clearFilters() {
    setTpa('')
    setTier('')
    setBudget('')
    update((current) => ({ ...current, aiSettings: { ...current.aiSettings, planBudget: '' } }))
    goToPair(0)
  }

  function choosePlan(plan: Plan) {
    editCategory({
      planId: plan.id,
      emirate: plan.emirates.includes(category.emirate) ? category.emirate : plan.emirates[0],
    })
  }

  function toggleCompare(planId: string) {
    if (compareIds.includes(planId)) {
      onCompareChange?.(compareIds.filter((id) => id !== planId))
    } else if (compareIds.length < 4) {
      onCompareChange?.([...compareIds, planId])
    } else {
      notify('You can compare up to 4 plans', 'info')
    }
  }

  function chooseRecommendation(plan: Plan) {
    const index = filtered.findIndex((item) => item.id === plan.id)
    if (index >= 0) {
      goToPair(Math.floor(index / plansPerPair))
    } else {
      clearFilters()
      const availableIndex = plans
        .filter((item) => item.emirates.includes(category.emirate))
        .findIndex((item) => item.id === plan.id)
      goToPair(Math.floor(Math.max(0, availableIndex) / plansPerPair))
    }
    choosePlan(plan)
    setHighlighted(plan.id)
    notify(`Selected ${plan.name} for Category ${category.letter}`)
  }

  const recommendations = showAi && line === 'Medical' && (
    <section className="plan-recommendations census-ai-card" aria-label="Smart recommendations">
      <div className="plan-recommendations-head">
        <span className="plan-badge">
          <SparklesIcon aria-hidden /> AI Refine
        </span>
        <h2>Smart Recommendations</h2>
      </div>
      <PricingNumberField
        label="Budget per Member (AED / Year)"
        value={budget}
        onChange={(value) => {
          setBudget(value)
          update((current) => ({ ...current, aiSettings: { ...current.aiSettings, planBudget: value } }))
          goToPair(0)
        }}
      />
      <small>
        {budgetLimit
          ? `${filtered.length} of ${available.length} matching plans fit this budget`
          : 'Filter plans by annual cost per member'}
      </small>
      <div>
        <p className="wf-label">Prioritize</p>
        <div className="plan-pills" role="group" aria-label="Recommendation priority">
          {priorities.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={item === priority}
              onClick={() => { setPriority(item); update((current) => ({ ...current, aiSettings: { ...current.aiSettings, planPriority: item } })) }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      {recommendation && recommendedPlan ? (
        <div className="plan-recommendation-result">
          <small>Recommended for Category {category.letter}</small>
          <strong>
            {formatTpa(recommendedPlan.tpa)} {recommendedPlan.name}
          </strong>
          {memberCount > 0 && (
            <span className="plan-badge">{money(perMember(recommendedPlan) ?? 0)} / member</span>
          )}
          <p>{recommendation.reason}</p>
          <small>{aiDisclaimer}</small>
          <Button size="sm" icon={CheckIcon} onClick={() => chooseRecommendation(recommendedPlan)}>
            Select AI Pick
          </Button>
        </div>
      ) : (
        <p className="plan-muted">
          Recommendations appear when this category has members and available plans.
        </p>
      )}
    </section>
  )

  return (
    <div className="plan-step">
      <style>{styles}</style>
      <fieldset className="plan-coverage plan-surface">
        <legend className="sr-only">Lines of Coverage</legend>
        <h2>Lines of Coverage</h2>
        <div className="plan-coverage-options">
          {coverageOptions.map(({ id, title, icon, description }) => (
            <OptionCard
              key={id}
              title={title}
              description={description}
              icon={icon}
              compact
              role="checkbox"
              selected={lines.includes(id)}
              disabled={id === 'Medical'}
              onSelect={() => toggleCoverage(id)}
            />
          ))}
        </div>
      </fieldset>
      {line === 'Medical' && showErrors && selectedCount < draft.categories.length && (
        <Alert type="error" title="Choose a plan for every category">
          {draft.categories
            .filter((item) => !item.planId)
            .map((item) => `Category ${item.letter}`)
            .join(', ')}{' '}
          still need a plan.
        </Alert>
      )}
      <section className="plan-filters plan-surface" aria-label="Plan filters">
        <header className="plan-filter-header">
          <div className="plan-pills" role="group" aria-label="Plan Options by Coverage">
            {lines.map((item) => {
              const option = coverageOptions.find(({ id }) => id === item)
              const Icon = option?.icon ?? ShieldIcon
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={line === item}
                  onClick={() => setLine(item)}
                >
                  <Icon aria-hidden /> {option?.title ?? item}
                </button>
              )
            })}
          </div>
          {line === 'Medical' && (
            <div className="plan-pills plan-categories" role="group" aria-label="Categories">
              {draft.categories.map((item) => (
                <button
                  key={item.letter}
                  type="button"
                  aria-pressed={category.letter === item.letter}
                  onClick={() => {
                    setCategoryLetter(item.letter)
                    goToPair(0)
                  }}
                >
                  Category {item.letter}
                  <span className="plan-category-count">
                    {draft.census.filter((member) => member.category === item.letter).length}
                  </span>
                  {item.planId && <CheckIcon aria-label="Plan selected" />}
                </button>
              ))}
            </div>
          )}
          <Button
            size="sm"
            variant="primary"
            className="plan-upload-action"
            icon={CloudUploadIcon}
            onClick={() => setUploadOpen(true)}
          >
            Upload Custom Plan
          </Button>
        </header>
        {line === 'Medical' && (
          <>
            <div className="plan-filter-row">
              <ChoiceDropdown
                label="Visa Emirate"
                value={category.emirate}
                options={emirates}
                icon={<MapIcon aria-hidden />}
                help="Filters the plans available"
                onChange={(emirate) => {
                  editCategory({
                    emirate,
                    planId: getPlan(category.planId)?.emirates.includes(emirate)
                      ? category.planId
                      : '',
                  })
                  goToPair(0)
                }}
              />
              <div>
                <p className="wf-label">TPA</p>
                <div className="plan-pills" role="group" aria-label="Filter by TPA">
                  {[{ id: '', name: 'All' }, ...planTiers].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={tpa === item.id}
                      onClick={() => {
                        setTpa(item.id)
                        goToPair(0)
                      }}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <p className="wf-label">Plan Type</p>
              <div className="plan-tiers" role="group" aria-label="Plan Type">
                {tiers.map(({ value, title, description, icon: Icon }) => (
                  <button
                    key={title}
                    type="button"
                    aria-pressed={tier === value}
                    onClick={() => {
                      setTier(value)
                      goToPair(0)
                    }}
                  >
                    <span className="plan-tier-icons">
                      <Icon aria-hidden />
                      <span>{tier === value && <CheckIcon aria-hidden />}</span>
                    </span>
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="plan-filter-status">
              <span>
                Showing {filtered.length} plans for {category.emirate}
              </span>
              <strong>
                {selectedCount} of {draft.categories.length} categories have a plan
              </strong>
              {selectedCount > 0 && (
                <Button
                  variant="link"
                  onClick={() =>
                    update((current) => ({
                      ...current,
                      categories: current.categories.map((item) => ({ ...item, planId: '' })),
                    }))
                  }
                >
                  Clear Selection
                </Button>
              )}
              {draft.categories.length > 1 && category.planId && (
                <Button
                  variant="link"
                  onClick={() => {
                    update((current) => ({
                      ...current,
                      categories: current.categories.map((item) => ({
                        ...item,
                        planId: category.planId,
                        emirate: category.emirate,
                      })),
                    }))
                    notify(`Applied ${getPlan(category.planId)?.name} to all categories`)
                  }}
                >
                  Apply to All Categories
                </Button>
              )}
            </div>
          </>
        )}
      </section>

      <MyPlans uploads={uploads} compareIds={compareIds} onToggle={toggleCompare}
        onRemove={(id) => {
          onUploadsChange?.(uploads.filter(({ plan }) => plan.id !== id))
          onCompareChange?.(compareIds.filter((planId) => planId !== id))
        }} />

      {line !== 'Medical' ? (
        <OptionalBenefits line={line} d={draft} update={update} />
      ) : (
        <>
          {recommendations &&
            (recommendationsTarget
              ? createPortal(recommendations, recommendationsTarget)
              : recommendations)}
          {filtered.length === 0 ? (
            <section className="plan-surface plan-empty">
              <h3>No plans match these filters</h3>
              <p>Change the TPA, plan type, or budget for {category.emirate}.</p>
              <Button size="sm" variant="secondary" onClick={clearFilters}>
                Clear Filters
              </Button>
            </section>
          ) : (
            <PlanDeck
              plans={filtered}
              page={page}
              direction={direction}
              view={view}
              onPage={goToPair}
              onView={setView}
              renderPlan={(plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  selected={category.planId === plan.id}
                  highlighted={highlighted === plan.id && category.planId === plan.id}
                  onAnimationEnd={(event) => {
                    if (event.animationName === 'plan-selected-pulse') setHighlighted('')
                  }}
                  badges={
                    recommendedPlan?.id === plan.id && (
                      <span className="plan-badge">
                        <SparklesIcon aria-hidden /> AI Pick
                      </span>
                    )
                  }
                  description={
                    memberCount
                      ? `Est. ${money(perMember(plan) ?? 0)} / member`
                      : 'Add members for an estimate'
                  }
                  specs={planFeatures.map(([label, read]) => [label, read(plan)] as const)}
                  footer={
                    <>
                      <div className="plan-card-price">
                        <span>
                          Est. annual · {memberCount} {memberCount === 1 ? 'member' : 'members'}
                        </span>
                        <strong>{memberCount ? money(premiums[plan.id]) : '—'}</strong>
                      </div>
                      <Button
                        size="sm"
                        variant={category.planId === plan.id ? 'primary' : 'secondary'}
                        icon={category.planId === plan.id ? CheckIcon : PlusIcon}
                        aria-pressed={category.planId === plan.id}
                        onClick={() =>
                          editCategory({ planId: category.planId === plan.id ? '' : plan.id })
                        }
                      >
                        {category.planId === plan.id ? 'Selected' : 'Select'} for Category{' '}
                        {category.letter}
                      </Button>
                      <div className="plan-card-links">
                        <Button variant="link" onClick={() => setDetails(plan)}>
                          View Details
                        </Button>
                        <Checkbox
                          label="Compare"
                          checked={compareIds.includes(plan.id)}
                          onChange={() => toggleCompare(plan.id)}
                        />
                      </div>
                    </>
                  }
                />
              )}
            />
          )}
        </>
      )}
      {compareIds.length > 0 && (
        <section className="plan-surface plan-compare" aria-label="Compare selected plans">
          <div className="plan-pills">
            <span className="plan-badge">Compare ({compareIds.length}/4)</span>
            {compareIds.map((id) => (
              <span className="plan-badge" key={id}>
                {uploads.find(({ plan }) => plan.id === id)?.plan.name ?? getPlan(id)?.name}
                <button
                  type="button"
                  aria-label={`Remove ${uploads.find(({ plan }) => plan.id === id)?.plan.name ?? getPlan(id)?.name} from comparison`}
                  onClick={() => toggleCompare(id)}
                >
                  <CloseIcon aria-hidden />
                </button>
              </span>
            ))}
          </div>
          <div className="plan-pills">
            <Button size="sm" variant="secondary" onClick={() => onCompareChange?.([])}>
              Clear
            </Button>
            <Button
              size="sm"
              className="plan-compare-button"
              disabled={compareIds.length < 2}
              onClick={() => onCompareOpen?.(category.letter)}
            >
              Compare Plans
            </Button>
          </div>
        </section>
      )}
      <UploadCustomPlanDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={(imported, fileName) => {
          onUploadsChange?.([...uploads, ...imported.map((plan) => ({ plan, fileName }))])
          setUploadOpen(false)
          notify(`${imported.length} ${imported.length === 1 ? 'plan' : 'plans'} uploaded`)
        }}
      />
      <Dialog
        open={!!details}
        onClose={() => setDetails(null)}
        title={details ? `${formatTpa(details.tpa)} · ${details.name}` : 'Plan Details'}
        size="lg"
        footer={
          <Button
            onClick={() => {
              if (details) choosePlan(details)
              setDetails(null)
            }}
          >
            Select for Category {category.letter}
          </Button>
        }
      >
        <PlanDetails plan={details} />
      </Dialog>
    </div>
  )
}
