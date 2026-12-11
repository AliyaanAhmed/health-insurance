import { useState } from 'react'
import {
  BuildingComplexIcon,
  CalendarClockIcon,
  CopyIcon,
  FileSpreadsheetIcon,
  MailIcon,
  PercentIcon,
  ShieldCheckIcon,
  UsersIcon,
} from '../../../../components/icons'
import { Button } from '../../../../components/ui/Button'
import { useToast } from '../../../../components/ui/ToastProvider'
import { formatAed, formatNumber, formatPercent } from '../../../../lib/formatters'
import type { BrokerQuote } from '../../../../state/BrokerProvider'
import styles from './QuotePremium/styles/quote-premium.css?inline'

export function QuotePremium({
  pricing,
  underwriter,
}: {
  pricing: BrokerQuote['pricing']
  underwriter?: { name: string; onMessage: () => void }
}) {
  const [period, setPeriod] = useState<'Annual' | 'Monthly'>('Annual')
  const notify = useToast()
  const annual = period === 'Annual'
  const heading = annual ? 'Total annual premium' : 'Monthly equivalent premium'
  const breakdown = pricing
    ? [
        {
          label: 'Medical premium',
          key: 'premium',
          legend: 'Base',
          amount: pricing.premium,
          icon: FileSpreadsheetIcon,
        },
        {
          label: 'Basmah / ICP fee',
          key: 'fee',
          legend: 'Basmah',
          amount: pricing.icpFee,
          icon: BuildingComplexIcon,
        },
        { label: 'VAT', key: 'vat', legend: 'VAT', amount: pricing.vat, icon: PercentIcon },
      ]
    : []
  const equivalentLabel = annual ? 'Monthly equivalent' : 'Annual total'
  const total = pricing ? (annual ? pricing.total : pricing.monthly) : null
  const equivalent = pricing ? (annual ? pricing.monthly : pricing.total) : null
  const amountForPeriod = (amount: number) => (annual ? amount : amount / 12)
  const proportion = (amount: number) => (pricing?.total ? amount / pricing.total : 0)

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(
        [
          `${heading}: ${formatAed(total)}`,
          ...breakdown.map(
            ({ label, amount }) => `${label}: ${formatAed(amountForPeriod(amount))}`,
          ),
          `${equivalentLabel}: ${formatAed(equivalent)}`,
        ].join('\n'),
      )
      notify('Premium summary copied')
    } catch {
      notify('Could not copy the premium summary', 'error')
    }
  }

  return (
    <aside className="wf-card quote-premium" aria-label="Premium summary">
      <style>{styles}</style>
      <div className="quote-premium-hero">
        <div className="quote-premium-heading">
          <h2>
            <ShieldCheckIcon aria-hidden /> {heading}
          </h2>
          {pricing && (
            <span className="quote-premium-meta">
              <UsersIcon aria-hidden />
              {pricing.members} {pricing.members === 1 ? 'member' : 'members'} · VAT incl.
            </span>
          )}
        </div>
        {total === null ? (
          <p className="text-h3">Awaiting pricing</p>
        ) : (
          <>
            <div className="quote-premium-total-row">
              <p className="quote-premium-total" aria-live="polite">
                <span>AED</span> <strong>{formatNumber(total, annual ? 0 : 2)}</strong>
              </p>
              <div
                className="quote-premium-period"
                role="group"
                aria-label="Premium display period"
              >
                {(['Annual', 'Monthly'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={period === option}
                    onClick={() => setPeriod(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            {!!pricing?.total && (
              <div className="quote-premium-composition">
                <div className="quote-premium-bar" aria-hidden="true">
                  {breakdown.map(({ key, amount }) => (
                    <span key={key} data-segment={key} style={{ flexGrow: proportion(amount) }} />
                  ))}
                </div>
                <ul className="quote-premium-legend" aria-label="Share of total premium">
                  {breakdown.map(({ key, legend, amount }) => (
                    <li key={key}>
                      <span data-segment={key} aria-hidden />
                      {legend} {formatPercent(proportion(amount), 1)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
      {pricing && (
        <dl className="quote-premium-breakdown text-caption">
          {breakdown.map(({ label, amount, icon: Icon }) => (
            <div key={label}>
              <dt>
                <Icon aria-hidden /> {label}
              </dt>
              <dd>{formatAed(amountForPeriod(amount))}</dd>
            </div>
          ))}
          <div className="quote-premium-equivalent">
            <dt>
              <CalendarClockIcon aria-hidden /> {equivalentLabel}
            </dt>
            <dd>{formatAed(equivalent)}</dd>
          </div>
        </dl>
      )}
      {(underwriter || pricing) && (
        <footer className="quote-premium-footer">
          {underwriter && (
            <div className="quote-premium-assignee">
              <span aria-hidden="true">
                {underwriter.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join('')}
              </span>
              <div>
                <p className="font-semibold text-ink">{underwriter.name}</p>
                <p className="text-caption text-muted">Assigned underwriter</p>
              </div>
            </div>
          )}
          <div className="quote-premium-actions">
            {underwriter && (
              <Button size="sm" icon={MailIcon} onClick={underwriter.onMessage}>
                Message underwriter
              </Button>
            )}
            {pricing && (
              <Button
                size="sm"
                icon={CopyIcon}
                variant="secondary"
                onClick={() => void copySummary()}
              >
                Copy
              </Button>
            )}
          </div>
        </footer>
      )}
    </aside>
  )
}
