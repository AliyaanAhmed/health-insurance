import { MagnifyingGlassMinus } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, SearchIcon } from '../../../../components/icons'
import { QuoteStatusBadge } from '../../../../components/ui/Feedback'
import { DashboardPopover } from '../../../../components/shared/DashboardPopover/DashboardPopover'
import { getPlan } from '../../../../data/planCatalog'
import { formatAed, formatDate, formatNumber, relativeTime } from '../../../../lib/formatters'
import type { BrokerQuote } from '../../../../state/BrokerProvider'
import { filterLabel, pipelineStages } from '../../dashboardModel'
import type { DashboardFilter } from '../../dashboardModel'

const filters: DashboardFilter[] = ['all', ...pipelineStages.map(({ key }) => key), 'expiring']

export function RecentQuotes({
  quotes,
  query,
  filter,
  onSearch,
  onFilter,
  onOpen,
}: {
  quotes: readonly BrokerQuote[]
  query: string
  filter: DashboardFilter
  onSearch: (query: string) => void
  onFilter: (filter: DashboardFilter) => void
  onOpen: (quote: BrokerQuote) => void
}) {
  return (
    <section className="bd-card bd-recent" aria-labelledby="broker-recent-title">
      <header className="bd-section-heading">
        <div>
          <h2 id="broker-recent-title">Recent quotes</h2>
          <p>Click any quote to inspect coverage details or continue editing</p>
        </div>
        <div className="bd-table-controls">
          <label className="bd-search">
            <SearchIcon aria-hidden />
            <input
              type="search"
              aria-label="Search recent quotes"
              placeholder="Search company or ID..."
              value={query}
              onChange={(event) => onSearch(event.target.value)}
            />
          </label>
          <DashboardPopover
            buttonClassName="bd-status-filter"
            trigger={
              <>
                {filterLabel(filter)}
                <ChevronDownIcon aria-hidden />
              </>
            }
          >
            {(close) => (
              <ul className="bd-status-options">
                {filters.map((key) => (
                  <li key={key}>
                    <button
                      type="button"
                      aria-pressed={filter === key}
                      onClick={() => {
                        onFilter(key)
                        close()
                      }}
                    >
                      {filterLabel(key)}
                      {filter === key && <CheckIcon aria-hidden />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </DashboardPopover>
          <Link className="bd-view-all" to="/quotes">
            View all <ArrowRightIcon aria-hidden />
          </Link>
        </div>
      </header>
      <div className="bd-table-scroll">
        <table>
          <thead>
            <tr>
              {['Quote ID', 'Company', 'Employees', 'Effective date', 'Plans', 'Monthly premium', 'Status', 'Updated'].map((label) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {quotes.map((quote) => {
              const employees = quote.census.length
                ? quote.census.filter((member) => member.relation === 'Employee').length
                : quote.estMembers
              const plans = quote.categories
                .map((category) => `${category.letter}: ${getPlan(category.planId)?.name ?? '—'}`)
                .join(' · ')

              return (
                <tr key={quote.id} onClick={() => onOpen(quote)}>
                  <td className="bd-quote-id">
                    <button
                      type="button"
                      className="quote-id-pill"
                      onClick={(event) => {
                        event.stopPropagation()
                        onOpen(quote)
                      }}
                    >
                      {quote.id}
                    </button>
                  </td>
                  <td className="bd-company">{quote.company}</td>
                  <td className="bd-employee-count">
                    {formatNumber(employees)}
                    <span>{quote.pricing ? `${formatNumber(quote.pricing.members)} lives` : ''}</span>
                  </td>
                  <td>{formatDate(quote.startDate)}</td>
                  <td className="bd-plans">{plans}</td>
                  <td className="bd-premium">
                    {quote.pricing ? formatAed(quote.pricing.monthly, { dp: 0 }) : '—'}
                  </td>
                  <td>
                    <QuoteStatusBadge status={quote.status} />
                  </td>
                  <td>{relativeTime(quote.updatedAt)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {quotes.length === 0 && (
        <div className="bd-empty">
          <span>
            <MagnifyingGlassMinus aria-hidden />
          </span>
          <strong>No matching quotes</strong>
          <p>Try clearing your search or status filter.</p>
        </div>
      )}
    </section>
  )
}
