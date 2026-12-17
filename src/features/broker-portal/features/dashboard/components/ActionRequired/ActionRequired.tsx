import { useEffect, useState } from 'react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleExclamationPointIcon,
  ClockIcon,
  FileTextIcon, 
} from '../../../../components/icons'
import type { FollowUp } from '../../dashboardModel'

const actions = {
  quote: { icon: FileTextIcon, label: 'Continue', tone: 'primary' },
  maf: { icon: FileTextIcon, label: 'Review MAF', tone: 'warning' },
  census: { icon: CircleExclamationPointIcon, label: 'Fix census', tone: 'error' },
  renewal: { icon: ClockIcon, label: 'Review', tone: 'warning' },
  upload: { icon: FileTextIcon, label: 'Upload', tone: 'primary' },
}
const rowsPerPage = 6

export function ActionRequired({
  followUps,
  onAction,
}: {
  followUps: readonly FollowUp[]
  onAction: (action: FollowUp) => void
}) {
  const [page, setPage] = useState(1)
  const pageCount = Math.max(1, Math.ceil(followUps.length / rowsPerPage))
  const currentPage = Math.min(page, pageCount)
  useEffect(() => {
    setPage((current) => Math.min(current, pageCount))
  }, [pageCount])
  const start = (currentPage - 1) * rowsPerPage
  const visibleFollowUps = followUps.slice(start, start + rowsPerPage)

  return (
    <section className="bd-card bd-follow-ups" aria-labelledby="broker-action-title">
      <header className="bd-section-heading">
        <div>
          <h2 id="broker-action-title">Action required</h2>
          <p>Items needing immediate broker follow-up</p>
        </div>
        <span className="bd-action-count">{followUps.length}</span>
      </header>
      {followUps.length === 0 ? (
        <p className="bd-empty">All caught up</p>
      ) : (
        <ul className="bd-action-list">
          {visibleFollowUps.map((action) => {
            const { icon: Icon, label, tone } = actions[action.kind]
            return (
              <li key={`${action.kind}-${action.quote.id}`}>
                <span className="bd-action-icon" data-tone={tone}>
                  <Icon aria-hidden />
                </span>
                <div>
                  <strong>{action.title}</strong>
                  <p>{action.detail}</p>
                </div>
                <button
                  type="button"
                  className={`bd-action-button${action.kind === 'renewal' ? ' bd-action-outline' : ''}`}
                  onClick={() => onAction(action)}
                >
                  {label}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {followUps.length > 0 && (
        <nav className="bd-action-pagination" aria-label="Action required pages">
          <span role="status">
            {start + 1}–{start + visibleFollowUps.length} of {followUps.length} actions
          </span>
          <div className="bd-action-page-controls">
            <button
              type="button"
              aria-label="Previous actions page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              <ChevronLeftIcon aria-hidden />
            </button>
            <span className="bd-action-page-indicator">
              Page {currentPage} of {pageCount}
            </span>
            <button
              type="button"
              aria-label="Next actions page"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              <ChevronRightIcon aria-hidden />
            </button>
          </div>
        </nav>
      )}
    </section>
  )
}
