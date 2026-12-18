import type { BrokerQuote } from '../state/BrokerProvider'
import type { QuoteDraft } from '../model/types'
import { restoreDates } from '../state/brokerPersistence'
import { summarizeCensus } from '../model/census'
import { minimumMembers } from '../data/planCatalog'
import { summarizeCensusForAi, suggestCensusFixes, suggestPlans, comparePlans, suggestBenefitFixes, forecastDependants, flagPremium, draftQuoteSummary, checkSubmission, summarizeQuote, summarizeDisclosures, findMafMismatches, summarizeMafProgress } from '../features/quotes/model/aiSuggestions'

/** Persist the same result objects used by the broker AI components. */
export function buildBrokerAiSnapshot(input: BrokerQuote) {
  const quote = restoreDates(JSON.parse(JSON.stringify(input))) as BrokerQuote
  const draft = { ...quote, address: typeof quote.address === 'string' ? { line: quote.address, area: '', emirate: '', poBox: '' } : quote.address } as unknown as QuoteDraft
  const pricing = quote.pricing
  const censusSummary = () => {
    const result = summarizeCensusForAi(quote.census, quote.startDate)
    if (result) return result
    const stats = summarizeCensus(quote.census, quote.startDate)
    const employees = stats.relation.Employee ?? 0
    const categories = Object.entries(stats.category).map(([category, count]) => `${category === '—' ? 'Unassigned' : `Cat ${category}`}: ${count}`).join(' · ')
    return {
      headline: `${stats.total} lives · ${employees} employees · ${stats.total - employees} dependants`,
      bullets: [`Gender split: ${stats.gender.Male ?? 0} Male / ${stats.gender.Female ?? 0} Female`, `Average age: ${stats.avgAge.toFixed(1)}`, categories, ...(stats.total < minimumMembers ? [`MAF notice: group is under ${minimumMembers} lives.`] : []), ...(stats.over60 ? [`MAF notice: ${stats.over60} over age 60.`] : [])],
    }
  }
  const capture = (generate: () => unknown) => {
    try { return { status: 'ready', data: generate() ?? null } }
    catch (error) { return { status: 'unavailable', reason: error instanceof Error ? error.message : 'Could not generate this AI section.' } }
  }
  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    source: 'health-insurance/broker-portal',
    overview: {
      quoteSummary: capture(() => draftQuoteSummary(draft, pricing)),
      overview: capture(() => summarizeQuote(quote)),
      submissionChecks: capture(() => checkSubmission(draft, pricing)),
    },
    members: {
      censusSummary: capture(censusSummary),
      censusFixes: capture(() => suggestCensusFixes(quote.census, quote.categories.length)),
      mafProgress: capture(() => quote.maf ? summarizeMafProgress(quote.maf) : null),
      disclosures: capture(() => quote.maf ? summarizeDisclosures(quote.maf.members) : null),
      mismatches: capture(() => quote.maf ? findMafMismatches(quote.maf.members) : null),
    },
    benefits: {
      planSuggestions: quote.categories.map((category) => ({ category: category.letter, result: capture(() => suggestPlans(draft, category.letter, { budget: Number(quote.aiSettings?.planBudget) || null, priorities: [quote.aiSettings?.planPriority ?? 'Low cost'] })) })),
      benefitSuggestions: capture(() => pricing ? suggestBenefitFixes(draft, pricing) : null),
    },
    compare: {
      categories: quote.categories.map((category) => {
        const options = (quote.planSnapshot?.generated ?? []).filter((plan) => plan.category === category.letter && plan.line.toLowerCase() === 'medical' && typeof plan.annual === 'number')
        return { category: category.letter, planIds: options.map((plan) => plan.id), result: capture(() => comparePlans(options.map((plan) => plan.id), Object.fromEntries(options.map((plan) => [plan.id, plan.annual as number])))) }
      }),
    },
    pricing: {
      premiumAnalysis: capture(() => pricing ? flagPremium(pricing) : null),
      dependantForecast: capture(() => pricing ? forecastDependants(draft, pricing, quote.aiSettings?.dependantBudget === undefined ? 12000 : Number(quote.aiSettings.dependantBudget) || 0) : null),
      benefitSuggestions: capture(() => pricing ? suggestBenefitFixes(draft, pricing) : null),
      quoteSummary: capture(() => draftQuoteSummary(draft, pricing)),
    },
  }
}
