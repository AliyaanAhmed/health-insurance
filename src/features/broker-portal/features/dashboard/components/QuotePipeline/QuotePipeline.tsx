import { InfoIcon, LayersIcon } from '../../../../components/icons'
import { formatAed } from '../../../../lib/formatters'
import { pipelineStages } from '../../dashboardModel'
import type { DashboardFilter, DashboardOverview } from '../../dashboardModel'

export function QuotePipeline({
  overview,
  filter,
  onFilter,
}: {
  overview: DashboardOverview
  filter: DashboardFilter
  onFilter: (filter: DashboardFilter) => void
}) {
  const { stageCounts, total, conversion, pipelinePremium, soldPremium } = overview
  const percentage = (count: number) => (total ? (count / total) * 100 : 0)
  const outcomes = [
    {
      label: 'In progress',
      count:
        stageCounts.draft + stageCounts.in_progress + stageCounts.submitted + stageCounts.accepted,
      tone: 'primary',
    },
    { label: 'Pending action', count: stageCounts.quoted + stageCounts.maf, tone: 'warning' },
    { label: 'Sold', count: stageCounts.sold, tone: 'success' },
    { label: 'Lost', count: stageCounts.lost, tone: 'error' },
  ]
  return (
    <section className="bd-card bd-pipeline" aria-labelledby="broker-pipeline-title">
      <header className="bd-section-heading">
        <div>
          <h2 id="broker-pipeline-title">Quote pipeline</h2>
          <p>Distribution across {total} quotes — click any stage to filter</p>
        </div>
        <span className="bd-tag">
          <LayersIcon aria-hidden />
          {total} total quotes
        </span>
      </header>
      <div className="bd-pipeline-health">
        <div className="bd-pipeline-legend">
          <strong>Pipeline health by outcome</strong>
          <ul>
            {outcomes.map(({ label, count, tone }) => (
              <li key={tone}>
                <span className="bd-dot" data-tone={tone} aria-hidden />
                {label} ({Math.round(percentage(count))}%)
              </li>
            ))}
          </ul>
        </div>
        <div className="bd-outcome-bar" aria-hidden>
          {outcomes
            .filter(({ count }) => count > 0)
            .map(({ count, label, tone }) => (
              <span
                key={tone}
                data-tone={tone}
                style={{ flex: count }}
                title={`${label}: ${count} quotes`}
              />
            ))}
        </div>
      </div>
      <div className="bd-stages">
        {pipelineStages.map(({ key, label, tone }) => (
          <button
            key={key}
            type="button"
            data-tone={tone}
            className="bd-stage"
            aria-pressed={key === filter}
            onClick={() => onFilter(key)}
          >
            <span>
              <span>
                <i className="bd-dot" data-tone={tone} aria-hidden />
                {label}
              </span>
              <span>
                {stageCounts[key]} <small>({Math.round(percentage(stageCounts[key]))}%)</small>
              </span>
            </span>
            <span className="bd-stage-track" aria-hidden>
              <span data-tone={tone} style={{ width: `${percentage(stageCounts[key])}%` }} />
            </span>
          </button>
        ))}
      </div>
      <div className="bd-financials">
        <dl>
          <div>
            <dt>Open pipeline premium</dt>
            <dd>{formatAed(pipelinePremium, { dp: 0 })}</dd>
          </div>
          <div>
            <dt>Sold premium (this year)</dt>
            <dd>{formatAed(soldPremium, { dp: 0 })}</dd>
          </div>
          <div>
            <dt>Conversion rate</dt>
            <dd>{conversion}%</dd>
          </div>
        </dl>
        <p>
          <InfoIcon aria-hidden />
          Annual premium incl. Basmah fee and 5% VAT (Conversion = sold ÷ decided)
        </p>
      </div>
    </section>
  )
}
