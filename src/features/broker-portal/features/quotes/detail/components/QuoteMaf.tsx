import type { BrokerQuote } from '../../../../state/BrokerProvider'
import { MemberFormsPanel } from '../../../member-forms/MemberFormsPanel'

export function QuoteMaf({ quote }: { quote: BrokerQuote }) {
  return <MemberFormsPanel q={quote} />
}
