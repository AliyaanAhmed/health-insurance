import { Link } from 'react-router-dom'
import { CalendarDaysIcon, CloseIcon, FunnelIcon, PlusIcon } from '../../../../components/icons'
import { useState } from 'react'
import { filterLabel } from '../../dashboardModel'
import type { DashboardFilter } from '../../dashboardModel'

export function DashboardGreeting({
  name,
  filter,
  onClear,
}: {
  name: string
  filter: DashboardFilter
  onClear: () => void
}) {
  const [dateLabel] = useState(() =>
    new Date().toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  )
  return (
    <section className="bd-greeting">
      <div>
        <p className="bd-eyebrow">Broker dashboard</p>
        <h1>Welcome back, {name}</h1>
        <p className="bd-date">
          <CalendarDaysIcon aria-hidden />
          {dateLabel}
        </p>
      </div>
      <div className="bd-greeting-actions">
        {filter !== 'all' && (
          <div className="bd-tag">
            <FunnelIcon aria-hidden />
            Status: {filterLabel(filter)}
            <button type="button" onClick={onClear} aria-label="Clear active filter">
              <CloseIcon aria-hidden />
            </button>
          </div>
        )}
        <Link className="bd-primary" to="/quotes/type">
          <PlusIcon aria-hidden />
          Create quote
        </Link>
      </div>
    </section>
  )
}
