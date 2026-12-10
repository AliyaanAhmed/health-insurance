import {
  ArrowUpRightIcon,
  BadgeCheckIcon,
  ClipboardListIcon,
  ClockIcon,
  FilePenIcon,
  HandshakeIcon,
  LayersIcon,
  SendIcon,
  TrophyIcon,
} from '../../../../components/icons'
import type { DashboardFilter, DashboardOverview } from '../../dashboardModel'

const metrics = [
  { key: 'draft', label: 'Drafts', icon: FilePenIcon },
  { key: 'submitted', label: 'Submitted', icon: SendIcon },
  { key: 'quoted', label: 'Quoted', icon: BadgeCheckIcon },
  { key: 'accepted', label: 'Accepted', icon: HandshakeIcon },
  { key: 'maf', label: 'MAF pending', icon: ClipboardListIcon, tone: 'warning' },
  { key: 'expiring', label: 'Expiring in 30 days', icon: ClockIcon, tone: 'warning' },
  { key: 'sold', label: 'Sold', icon: TrophyIcon, tone: 'success' },
  { key: 'all', label: 'All quotes', icon: LayersIcon, tone: 'neutral' },
] as const satisfies readonly {
  key: DashboardFilter
  label: string
  icon: typeof FilePenIcon
  tone?: string
}[]

export function DashboardMetrics({
  overview,
  filter,
  onFilter,
}: {
  overview: DashboardOverview
  filter: DashboardFilter
  onFilter: (key: DashboardFilter) => void
}) {
  return (
    <section aria-label="Quote summary metrics" className="bd-metrics">
      {metrics.map((metric) => {
        const { key, label, icon: Icon } = metric
        const value =
          key === 'all'
            ? overview.total
            : key === 'expiring'
              ? overview.expiringCount
              : overview.stageCounts[key]
        return (
          <button
            key={key}
            type="button"
            className="bd-metric"
            aria-pressed={filter === key}
            onClick={() => onFilter(key)}
          >
            <span className="bd-metric-icon" data-tone={'tone' in metric ? metric.tone : 'primary'}>
              <Icon aria-hidden />
            </span>
            <span className="bd-metric-copy">
              <span>{label}</span>
              <strong>{value}</strong>
            </span>
            <ArrowUpRightIcon className="bd-metric-arrow" aria-hidden />
          </button>
        )
      })}
    </section>
  )
}
