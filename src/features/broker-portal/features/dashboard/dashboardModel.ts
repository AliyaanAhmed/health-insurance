import { quoteStatusGroups, quoteStatuses } from '../../data/demoQuotes'
import { daysBetween, today } from '../../lib/formatters'
import { validateCensus } from '../../model/census'
import { completedMafStatuses } from '../../data/planCatalog'
import { isExpiring } from '../../model/quoteNavigation'
import type { BrokerQuote } from '../../state/BrokerProvider'

export const pipelineStages = [
  { key: 'draft', label: 'Draft', tone: 'primary' },
  { key: 'in_progress', label: 'In progress', tone: 'primary' },
  { key: 'submitted', label: 'Submitted', tone: 'primary' },
  { key: 'quoted', label: 'Quoted', tone: 'warning' },
  { key: 'accepted', label: 'Accepted', tone: 'primary' },
  { key: 'maf', label: 'MAF pending', tone: 'warning' },
  { key: 'sold', label: 'Sold', tone: 'success' },
  { key: 'lost', label: 'Lost', tone: 'error' },
] as const

export type DashboardFilter = (typeof pipelineStages)[number]['key'] | 'all' | 'expiring'
export type FollowUpKind = 'census' | 'renewal' | 'upload' | 'quote' | 'maf'
export type FollowUp = { kind: FollowUpKind; quote: BrokerQuote; title: string; detail: string }

export function dashboardQuoteStatus(quote: BrokerQuote) {
  return quoteStatuses[quote.status as keyof typeof quoteStatuses]?.label ?? quote.status
}

export const filterLabel = (filter: DashboardFilter) =>
  filter === 'all'
    ? 'All statuses'
    : filter === 'expiring'
      ? 'Expiring in 30 days'
      : (pipelineStages.find(({ key }) => key === filter)?.label ?? filter)

export function matchesDashboardFilter(quote: BrokerQuote, filter: DashboardFilter) {
  return filter === 'expiring'
    ? isExpiring(quote)
    : (quoteStatusGroups.find(({ id }) => id === filter)?.match(quote.status) ?? false)
}

export function getDashboardOverview(quotes: readonly BrokerQuote[]) {
  const stageCounts = Object.fromEntries(
    pipelineStages.map(({ key }) => [
      key,
      quotes.filter((quote) => matchesDashboardFilter(quote, key)).length,
    ]),
  )
  const expiring = quotes.filter(isExpiring)
  const sold = quotes.filter((quote) => matchesDashboardFilter(quote, 'sold'))
  const lost = stageCounts.lost
  const soldPremium = sold.reduce((sum, quote) => sum + (quote.pricing?.total ?? 0), 0)
  const pipelinePremium = quotes
    .filter((quote) =>
      [
        'in_progress',
        'submitted',
        'under_review',
        'quoted',
        'proposal_sent',
        'accepted',
        'maf_sent',
        'maf_in_progress',
        'maf_completed',
      ].includes(quote.status),
    )
    .reduce((sum, quote) => sum + (quote.pricing?.total ?? 0), 0)
  const followUps: FollowUp[] = []
  for (const quote of quotes) {
    if (quote.archived || ['sold', 'lost', 'withdrawn'].includes(quote.status)) continue
    if (['draft', 'in_progress'].includes(quote.status)) {
      const invalid = validateCensus(quote.census, quote.categoryCount).blocking
      const censusIncomplete = !quote.census.length || invalid > 0
      const stage =
        quote.step <= 1
          ? 'Company details incomplete'
          : censusIncomplete
            ? invalid
              ? 'Census rows need attention'
              : 'Census not finished'
            : quote.categories.some((category) => !category.planId)
              ? 'Plan selection not finished'
              : quote.step <= 4
                ? 'Benefits and pricing need review'
                : 'Quote ready to submit'
      followUps.push({
        kind: quote.step > 1 && censusIncomplete ? 'census' : 'quote',
        quote,
        title: stage,
        detail: quote.company,
      })
    }
    if (isExpiring(quote))
      followUps.push({
        kind: 'renewal',
        quote,
        title: quote.company,
        detail: `Expires in ${daysBetween(today(), quote.validUntil)} days`,
      })
    if (quote.maf && !quote.maf.submittedToUw) {
      const pending = quote.maf.members.filter(
        (member) => !completedMafStatuses.includes(member.status),
      ).length
      const review = quote.maf.members.filter(
        (member) => member.status === 'needs_review' && !member.reviewed,
      ).length
      if (pending || review)
        followUps.push({
          kind: 'maf',
          quote,
          title: pending ? `${pending} MAF forms pending` : `${review} MAF forms need review`,
          detail: quote.company,
        })
    } else if (!quote.maf && quote.status === 'accepted') {
      followUps.push({
        kind: 'maf',
        quote,
        title: 'Send member application forms',
        detail: quote.company,
      })
    } else if (!quote.maf && quote.status === 'under_review') {
      const pending = Math.max(
        0,
        (quote.pricing?.mafCount ?? 0) -
          quote.attachments.filter((file) => file.type === 'MAF').length,
      )
      if (pending)
        followUps.push({
          kind: 'upload',
          quote,
          title: `${pending} MAF forms pending`,
          detail: quote.company,
        })
    }
  }

  return {
    stageCounts,
    total: quotes.length,
    expiringCount: expiring.length,
    pipelinePremium,
    soldPremium,
    conversion: Math.round((sold.length / Math.max(1, sold.length + lost)) * 100),
    followUps,
  }
}

export type DashboardOverview = ReturnType<typeof getDashboardOverview>
