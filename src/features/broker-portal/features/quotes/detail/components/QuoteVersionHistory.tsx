import type { BrokerQuote } from '../../../../state/BrokerProvider'
import { useState } from 'react'
import { useBroker } from '../../../../state/BrokerProvider'
import { Button } from '../../../../components/ui/Button'
import { Badge, QuoteStatusBadge } from '../../../../components/ui/Feedback'
import { useToast } from '../../../../components/ui/ToastProvider'
import { addDays, formatAed, formatDate } from '../../../../lib/formatters'

export function QuoteVersionHistory({ quote }: { quote: BrokerQuote }) {
  const [activeVersion, setActiveVersion] = useState(quote.version)
  const { updateQuote } = useBroker()
  const notify = useToast()
  const pricing = quote.pricing
  const versions = Array.from({ length: quote.version }, (_, index) => quote.version - index).map(
    (g) => ({
      v: g,
      id: 90660 + quote.seq * 10 + g,
      premium: pricing ? pricing.total * (1 - (quote.version - g) * 0.035) : null,
      status: g === quote.version ? quote.status : 'Superseded',
      date: addDays(quote.createdAt, g - 1),
    }),
  )

  return (
    <div className="mt-8 space-y-4 border-t border-line-subtle pt-6">
      <h3>{'Version history'}</h3>
      <p className="text-caption text-muted">
        {
          'Every edit saves a new version. Older versions stay available. Choose the version to submit.'
        }
      </p>
      <div
        className="quote-detail-table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Quote versions"
      >
        <table className="w-full">
          <thead>
            <tr>
              <th className="wf-th w-12">
                <span className="sr-only">{'Active'}</span>
              </th>
              <th className="wf-th">{'Version'}</th>
              <th className="wf-th">{'Quote Id'}</th>
              <th className="wf-th text-end">{'Premium (incl. fees & VAT)'}</th>
              <th className="wf-th">{'Status'}</th>
              <th className="wf-th">{'Quote type'}</th>
              <th className="wf-th">{'Created'}</th>
              <th className="wf-th">{'Files'}</th>
            </tr>
          </thead>
          <tbody>
            {versions.map((g) => (
              <tr key={g.v} className={activeVersion === g.v ? 'bg-primary-soft' : ''}>
                <td className="wf-td">
                  <input
                    type="radio"
                    name="ver"
                    aria-label={`Make version ${g.v} active`}
                    checked={activeVersion === g.v}
                    onChange={() => setActiveVersion(g.v)}
                    className="accent-accent"
                  />
                </td>
                <td className="wf-td font-medium">
                  {'Version '}
                  {g.v}
                </td>
                <td className="wf-td">{g.id}</td>
                <td className="wf-td num">{g.premium ? formatAed(g.premium) : '—'}</td>
                <td className="wf-td">
                  {g.status === 'Superseded' ? (
                    <Badge tone="muted">{'Superseded'}</Badge>
                  ) : (
                    <QuoteStatusBadge status={g.status} />
                  )}
                </td>
                <td className="wf-td">{'Indicative'}</td>
                <td className="wf-td">{formatDate(g.date)}</td>
                <td className="wf-td">
                  <button
                    type="button"
                    className="text-caption text-primary hover:underline"
                    onClick={() => notify('Version PDF (preview downloads are disabled)', 'info')}
                  >
                    {'PDF'}
                  </button>
                  {' · '}
                  <button
                    type="button"
                    className="text-caption text-primary hover:underline"
                    onClick={() =>
                      notify('Version census (preview downloads are disabled)', 'info')
                    }
                  >
                    {'Census'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end">
        <Button
          disabled={activeVersion === quote.version && quote.status !== 'in_progress'}
          onClick={() => {
            notify(`Version ${activeVersion} submitted to underwriting`)
            updateQuote(quote.id, { status: 'submitted' })
          }}
        >
          {'Submit version '}
          {activeVersion}
        </Button>
      </div>
    </div>
  )
}
