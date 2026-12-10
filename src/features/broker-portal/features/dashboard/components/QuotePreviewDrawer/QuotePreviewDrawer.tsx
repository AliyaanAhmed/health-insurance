import { Link } from 'react-router-dom'
import { formatTpa, getPlan } from '../../../../data/planCatalog'
import { formatDate, relativeTime } from '../../../../lib/formatters'
import { quotePath } from '../../../../model/quoteNavigation'
import type { BrokerQuote } from '../../../../state/BrokerProvider'
import { DashboardDrawer } from '../DashboardDrawer/DashboardDrawer'
import { dashboardQuoteStatus } from '../../dashboardModel'

export function QuotePreviewDrawer({
  quote,
  onClose,
}: {
  quote: BrokerQuote
  onClose: () => void
}) {
  const networks = [
    ...new Set(
      quote.categories.flatMap(({ planId }) => {
        const plan = getPlan(planId)
        return plan ? [`${formatTpa(plan.tpa)} ${plan.network}`] : []
      }),
    ),
  ]
  return (
    <DashboardDrawer
      eyebrow={quote.id}
      title={quote.company}
      onClose={onClose}
      primary={
        <Link className="bd-primary" to={quotePath(quote)}>
          Open full quote
        </Link>
      }
    >
      <dl className="bd-drawer-details">
        <div>
          <dt>Status</dt>
          <dd>{dashboardQuoteStatus(quote)}</dd>
        </div>
        <div>
          <dt>Policy start</dt>
          <dd>{formatDate(quote.startDate)}</dd>
        </div>
        <div>
          <dt>Last updated</dt>
          <dd>{relativeTime(quote.updatedAt)}</dd>
        </div>
        <div>
          <dt>TPA network</dt>
          <dd>{networks.join(', ') || '—'}</dd>
        </div>
      </dl>
      <p className="bd-muted">Annual premium estimate includes Basmah fee and 5% UAE VAT.</p>
    </DashboardDrawer>
  )
}
