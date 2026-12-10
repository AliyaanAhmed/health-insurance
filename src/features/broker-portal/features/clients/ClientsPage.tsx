import { useBroker } from '../../state/BrokerProvider'
import type { BrokerQuote } from '../../state/BrokerProvider'
import { useDemoView } from '../../hooks/useDemoView'
import { useNavigate } from 'react-router-dom'
import * as React from 'react'
import { BrokerPageHeading } from '../../components/layout/BrokerLayout'
import { Button } from '../../components/ui/Button'
import { PlusIcon } from '../../components/icons'
import { SearchInput } from '../../components/ui/Fields'
import { ResultState } from '../../components/ui/ResultState'
import { EmptyState, QuoteStatusBadge } from '../../components/ui/Feedback'
import { quotePageSizes } from '../quotes/QuotesPage'
export function ClientsPage() {
  const { quotes } = useBroker()
  const { state, retry } = useDemoView()
  const a = useNavigate()
  const [s, i] = React.useState('')
  const l = React.useMemo(() => {
    const c: Record<
      string,
      {
        name: string
        licence: string
        industry: string
        contact: BrokerQuote['contact']
        quotes: BrokerQuote[]
      }
    > = {}
    quotes
      .filter((o) => !o.archived)
      .forEach((o) => {
        var u
        ;(
          c[(u = o.tradeLicence)] ||
          (c[u] = {
            name: o.company.replace(' (copy)', ''),
            licence: o.tradeLicence,
            industry: o.industry,
            contact: o.contact,
            quotes: [],
          })
        ).quotes.push(o)
      })
    return Object.values(c).filter((o) => o.name.toLowerCase().includes(s.toLowerCase()))
  }, [quotes, s])
  return (
    <>
      <BrokerPageHeading
        eyebrow="Book of business"
        title="Clients"
        subtitle="Companies you have quoted, grouped by trade licence"
        actions={
          <Button icon={PlusIcon} onClick={() => a('/quotes/new')}>
            {'New client quote'}
          </Button>
        }
      />
      <div className="wf-card">
        <div className="border-b border-line p-4">
          <SearchInput
            className="max-w-sm"
            value={s}
            onChange={i}
            placeholder="Search clients"
            label="Search clients"
          />
        </div>
        <ResultState
          state={state}
          retry={retry}
          empty={
            <EmptyState
              title="No clients yet"
              body="Clients are added when you create a quote."
              action={
                <Button icon={PlusIcon} onClick={() => a('/quotes/new')}>
                  {'Create quote'}
                </Button>
              }
            />
          }
        >
          {l.length === 0 ? (
            <EmptyState title="No clients match" body={`Nothing found for “${s}”.`} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    {[
                      'Company',
                      'Trade licence',
                      'Industry',
                      'Primary contact',
                      'Quotes',
                      'Latest status',
                    ].map((c) => (
                      <th key={c} className="wf-th">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {l.map((c) => {
                    var d
                    var u
                    const o = [...c.quotes].sort(
                      (m, f) => f.updatedAt.getTime() - m.updatedAt.getTime(),
                    )[0]
                    return (
                      <tr
                        key={c.licence}
                        className="cursor-pointer hover:bg-primary-soft"
                        onClick={() => a(quotePageSizes(o))}
                      >
                        <td className="wf-td font-medium">{c.name}</td>
                        <td className="wf-td">{c.licence}</td>
                        <td className="wf-td">{c.industry}</td>
                        <td className="wf-td">
                          {(d = c.contact) == null ? undefined : d.name}
                          <br />
                          <span className="text-caption text-muted">
                            {(u = c.contact) == null ? undefined : u.email}
                          </span>
                        </td>
                        <td className="wf-td num">{c.quotes.length}</td>
                        <td className="wf-td">
                          <QuoteStatusBadge status={o.status} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </ResultState>
      </div>
    </>
  )
}
