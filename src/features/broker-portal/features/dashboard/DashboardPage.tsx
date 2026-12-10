import { useState } from 'react'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useDemoView } from '../../hooks/useDemoView'
import { useBroker } from '../../state/BrokerProvider'
import type { BrokerQuote } from '../../state/BrokerProvider'
import { ActionRequired } from './components/ActionRequired/ActionRequired'
import { CreateQuoteDrawer } from './components/CreateQuoteDrawer/CreateQuoteDrawer'
import { DashboardGreeting } from './components/DashboardGreeting/DashboardGreeting'
import { DashboardMetrics } from './components/DashboardMetrics/DashboardMetrics'
import { DashboardNav } from '../../components/shared/DashboardNav/DashboardNav'
import { FollowUpDrawer } from './components/FollowUpDrawer/FollowUpDrawer'
import { QuotePipeline } from './components/QuotePipeline/QuotePipeline'
import { QuotePreviewDrawer } from './components/QuotePreviewDrawer/QuotePreviewDrawer'
import { RecentQuotes } from './components/RecentQuotes/RecentQuotes'
import { getDashboardOverview, matchesDashboardFilter } from './dashboardModel'
import type { DashboardFilter, FollowUp } from './dashboardModel'
import dashboardStyles from './dashboardStyles'

type Drawer =
  { kind: 'create' } | { kind: 'quote'; quote: BrokerQuote } | { kind: 'action'; action: FollowUp }

export function DashboardPage() {
  const { broker, quotes } = useBroker()
  const { state, retry } = useDemoView()
  const [filter, setFilter] = useState<DashboardFilter>('all')
  const [query, setQuery] = useState('')
  const [drawer, setDrawer] = useState<Drawer | null>(null)
  const activeQuotes = state === 'empty' ? [] : quotes.filter((quote) => !quote.archived)
  const overview = getDashboardOverview(activeQuotes)
  const search = query.trim().toLowerCase()
  const matching = activeQuotes
    .filter(
      (quote) =>
        matchesDashboardFilter(quote, filter) &&
        (!search ||
          quote.company.toLowerCase().includes(search) ||
          quote.id.toLowerCase().includes(search)),
    )
    .sort((left, right) => Number(right.updatedAt) - Number(left.updatedAt))
  const recentQuotes = search || filter !== 'all' ? matching : matching.slice(0, 5)
  const closeDrawer = () => setDrawer(null)

  return (
    <div className="modern-broker-dashboard">
      <style>{dashboardStyles}</style>
      <DashboardNav onCreate={() => setDrawer({ kind: 'create' })} />
      <div id="broker-content" tabIndex={-1} className="bd-workspace">
        <DashboardGreeting
          name={broker.name.split(' ')[0]}
          filter={filter}
          onClear={() => {
            setFilter('all')
            setQuery('')
          }}
        />
        {state === 'error' ? (
          <div className="bd-card">
            <ErrorState onRetry={retry} />
          </div>
        ) : state === 'loading' ? (
          <div className="bd-metrics" role="status" aria-label="Loading dashboard">
            {Array.from({ length: 8 }, (_, index) => (
              <div className="bd-card" key={index}>
                <Skeleton className="h-7" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <DashboardMetrics overview={overview} filter={filter} onFilter={setFilter} />
            <div className="bd-middle">
              <QuotePipeline overview={overview} filter={filter} onFilter={setFilter} />
              <ActionRequired
                followUps={overview.followUps}
                onAction={(action) => setDrawer({ kind: 'action', action })}
              />
            </div>
            <RecentQuotes
              quotes={recentQuotes}
              filter={filter}
              query={query}
              onSearch={setQuery}
              onFilter={setFilter}
              onOpen={(quote) => setDrawer({ kind: 'quote', quote })}
            />
          </>
        )}
      </div>
      {drawer?.kind === 'create' && <CreateQuoteDrawer onClose={closeDrawer} />}
      {drawer?.kind === 'quote' && (
        <QuotePreviewDrawer quote={drawer.quote} onClose={closeDrawer} />
      )}
      {drawer?.kind === 'action' && <FollowUpDrawer action={drawer.action} onClose={closeDrawer} />}
    </div>
  )
}
