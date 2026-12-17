import { demoRoles, quoteStatusOrder, quoteStepByStatus } from '../../../../data/demoQuotes'
import { completedMafStatuses } from '../../../../data/planCatalog'
import { addDays } from '../../../../lib/formatters'
import type { BrokerQuote } from '../../../../state/BrokerProvider'

type BrokerName = { name: string }

export function buildQuoteTimeline(e: BrokerQuote, t: BrokerName) {
  var d
  const r = quoteStepByStatus[e.status as keyof typeof quoteStepByStatus] ?? 0
  const a = ['declined', 'lost', 'expired'].includes(e.status)
  const s = e.createdAt
  const i = e.maf ? e.maf.members.filter((u) => completedMafStatuses.includes(u.status)).length : 0
  const l = (u: number) =>
    u === 3 || u === 6
      ? demoRoles.name
      : u === 5
        ? 'Members'
        : t.name
  const c: Partial<Record<string, string>> = {
    draft: 'Quote created from census upload',
    submitted: 'Quote submitted to underwriting',
    under_review: 'Underwriter reviewing census and pricing',
    quoted: 'Indicative terms prepared for the proposal',
    proposal_sent: `Proposal emailed to ${((d = e.contact) == null ? undefined : d.email) ?? 'client'}`,
    accepted: 'Client signed the proposal',
    maf_sent: e.maf
      ? `Sent to ${e.maf.members.filter((u) => u.sentOn).length}; ${i} of ${e.maf.members.length} submitted`
      : 'Send MAF to members',
    maf_completed: 'All forms submitted',
    final_review: 'Final review of MAFs and disclosures',
    bound: 'Approved and bound',
  }
  const o = (u: number) =>
    e.maf && u === 4 ? e.maf.sentAt : e.maf && u === 5 ? new Date() : addDays(s, u * 2)
  return quoteStatusOrder.map((u, m) => ({
    ...u,
    state:
      a && m === r
        ? 'branch'
        : m < r || (m === r && ['bound', 'issued'].includes(e.status))
          ? 'done'
          : m === r
            ? 'current'
            : 'upcoming',
    date: m <= r ? o(m) : null,
    actor: m <= r ? l(m) : null,
    comment: m <= r ? c[u.id] : null,
  }))
}
