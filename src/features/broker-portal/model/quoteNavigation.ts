import { daysBetween, today } from '../lib/formatters'
import type { BrokerQuote } from '../state/BrokerProvider'

export const isExpiring = (quote: Pick<BrokerQuote, 'validUntil' | 'status'>) => {
  if (!quote.validUntil || !['in_progress', 'quoted', 'proposal_sent'].includes(quote.status)) {
    return false
  }
  const remaining = daysBetween(today(), quote.validUntil)
  return remaining >= 0 && remaining <= 30
}

export const quotePath = ({ id, status }: Pick<BrokerQuote, 'id' | 'status'>) =>
  status === 'draft' ? `/quotes/${id}/edit` : `/quotes/${id}`
