import { quoteStatusGroups, quoteStatuses } from '../../data/demoQuotes'
import { daysBetween, today } from '../../lib/formatters'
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
export type FollowUpKind = 'census' | 'renewal' | 'upload'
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
  const followUps: FollowUp[] = [
    ...quotes
      .filter((quote) => quote.status === 'draft' && quote.step === 2)
      .map((quote) => ({
        kind: 'census' as const,
        quote,
        title: 'Census not finished',
        detail: quote.company,
      })),
    ...expiring.slice(0, 3).map((quote) => ({
      kind: 'renewal' as const,
      quote,
      title: quote.company,
      detail: `Expires in ${daysBetween(today(), quote.validUntil)} days`,
    })),
    ...quotes
      .filter((quote) => quote.status === 'under_review' && quote.pricing?.mafCount)
      .map((quote) => ({
        kind: 'upload' as const,
        quote,
        title: `${quote.pricing?.mafCount} MAF forms pending`,
        detail: quote.company,
      })),
  ]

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
