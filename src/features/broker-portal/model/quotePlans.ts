import { createBenefits, defaultFees, formatTpa, getPlan, plans } from '../data/planCatalog'
import { optionalBenefitPlans, quoteAddOns } from '../data/optionalPlans'
import { calculatePricing } from './pricing'
import type {
  CensusMember,
  PricingDraft,
  QuoteCategory,
  QuoteDraft,
  QuotePlanAmount,
  QuotePlanSnapshot,
} from './types'

export function hasFinalizedMedicalPlans(categories: readonly QuoteCategory[]) {
  return categories.length > 0 && categories.every(({ planId }) => Boolean(getPlan(planId)))
}

export function calculateQuotePricing(draft: PricingDraft & { census: CensusMember[] }) {
  if (!draft.census.length || !hasFinalizedMedicalPlans(draft.categories)) return null
  const pricing = calculatePricing(draft, draft.census)
  return pricing.premium > 0 ? pricing : null
}

export function estimateMedicalPlan(
  draft: PricingDraft,
  census: CensusMember[],
  category: QuoteCategory,
  planId: string,
) {
  return calculatePricing(
    {
      ...draft,
      categories: [{ ...category, planId, benefits: createBenefits(), optional: {} }],
    },
    census,
  ).categories[0].premium
}

export function buildQuotePlans(
  quote: PricingDraft &
    Pick<QuoteDraft, 'census' | 'lifeOption'> &
    Partial<Pick<QuoteDraft, 'lines'>>,
  pricing: ReturnType<typeof calculatePricing> | null,
): QuotePlanSnapshot {
  const generated: QuotePlanAmount[] = []
  const finalized: QuotePlanAmount[] = []
  const { census } = quote
  for (const category of quote.categories) {
    const selected = getPlan(category.planId)
    const categoryPricing = pricing?.categories.find(({ letter }) => letter === category.letter)
    const hasMembers = census.some((member) => member.category === category.letter)
    for (const plan of plans.filter(
      (item) => item.emirates.includes(category.emirate) || item.id === selected?.id,
    )) {
      const option = {
        id: plan.id,
        category: category.letter,
        line: 'Medical',
        name: plan.name,
        provider: formatTpa(plan.tpa),
        coverage: plan.network,
        annual: hasMembers ? estimateMedicalPlan(quote, census, category, plan.id) : null,
      }
      generated.push(option)
      if (plan.id === selected?.id)
        finalized.push({ ...option, annual: categoryPricing?.premium ?? null })
    }
    for (const [line, { benefit, plans: options }] of Object.entries(optionalBenefitPlans)) {
      const selection = category.benefits[benefit]
      if (!quote.lines?.includes(line) && (!selection || selection === 'Not covered')) continue
      const estimate = (value: string) =>
        calculatePricing(
          {
            ...quote,
            categories: [{ ...category, benefits: { ...category.benefits, [benefit]: value } }],
          },
          census,
        ).premium
      const baseline = selected && hasMembers ? estimate('Not covered') : null
      for (const { v, name } of options) {
        const option = {
          id: benefit + ':' + v,
          category: category.letter,
          line,
          name,
          coverage: v,
          annual: baseline === null ? null : (estimate(v) - baseline) * (1 + defaultFees),
        }
        generated.push(option)
        if (v === selection) finalized.push(option)
      }
    }
  }
  if (quote.lines?.includes('Group life') || quote.lifeOption) {
    for (const item of quoteAddOns) {
      const option = {
        id: item.v,
        category: null,
        line: 'Group life',
        name: item.name,
        coverage: item.desc,
        annual: null,
      }
      generated.push(option)
      if (item.v === quote.lifeOption) finalized.push(option)
    }
  }
  return { generated, finalized }
}
