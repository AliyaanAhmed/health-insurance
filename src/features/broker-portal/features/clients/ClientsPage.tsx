import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BuildingComplexIcon as Buildings,
  FileTextIcon as FileText,
  ClockIcon as Clock,
  CircleCheckIcon as CheckCircle,
  LibraryIcon as Briefcase,
  UserIcon as User,
  LayersIcon as Stack,
  HeartPulseIcon as Pulse,
  ArrowUpRightIcon as ArrowUpRight,
  BadgeCheckIcon as SealCheck,
} from '../../components/icons'
import { useBroker } from '../../state/BrokerProvider'
import { useDemoView } from '../../hooks/useDemoView'
import { BrokerPageHeading } from '../../components/layout/BrokerLayout'
import { Button } from '../../components/ui/Button'
import { DownloadIcon, PlusIcon } from '../../components/icons'
import { SearchInput } from '../../components/ui/Fields'
import { ResultState } from '../../components/ui/ResultState'
import { EmptyState, QuoteStatusBadge } from '../../components/ui/Feedback'
import {
  DirectoryStyles,
  DirectoryPagination,
  DirectoryColumn,
} from '../../components/shared/DirectoryWorkspace/DirectoryWorkspace'
import { QuoteFilterSelect } from '../quotes/components/QuoteFilterSelect/QuoteFilterSelect'
import { downloadText, encodeCsv } from '../../lib/downloads'
import { quotePath } from '../../model/quoteNavigation'
import { Tabs } from '../../components/ui/Navigation'

const groups = [
  { id: 'all', label: 'All clients', statuses: [] },
  { id: 'draft', label: 'Draft', statuses: ['draft'] },
  { id: 'submitted', label: 'Submitted', statuses: ['submitted'] },
  {
    id: 'review',
    label: 'Review & MAF',
    statuses: [
      'in_progress',
      'under_review',
      'quoted',
      'proposal_sent',
      'maf_sent',
      'maf_in_progress',
      'maf_completed',
      'underwriting',
    ],
  },
  { id: 'accepted', label: 'Bound & accepted', statuses: ['accepted', 'sold'] },
  { id: 'closed', label: 'Declined / Lost', statuses: ['lost', 'declined', 'withdrawn'] },
]
export function ClientsPage() {
  const { quotes } = useBroker()
  const { state, retry } = useDemoView()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [industry, setIndustry] = useState('')
  const [page, setPage] = useState(1)
  const clients = useMemo(() => {
    const grouped = new Map<string, typeof quotes>()
    quotes
      .filter((q) => !q.archived)
      .forEach((q) => {
        const key = q.tradeLicence.trim() || q.company.trim().toLowerCase()
        grouped.set(key, [...(grouped.get(key) ?? []), q])
      })
    return [...grouped.entries()].map(([id, entries]) => ({
      id,
      quotes: entries,
      latest: [...entries].sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt))[0],
    }))
  }, [quotes])
  const count = (group: (typeof groups)[number]) =>
    clients.filter((client) => group.id === 'all' || group.statuses.includes(client.latest.status))
      .length
  const filtered = clients.filter(
    ({ latest: q }) =>
      (status === 'all' || groups.find((g) => g.id === status)?.statuses.includes(q.status)) &&
      (!industry || q.industry === industry) &&
      [q.company, q.tradeLicence, q.contact.name, q.contact.email]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase()),
  )
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / 8)))
  const reset = () => {
    setSearch('')
    setIndustry('')
    setStatus('all')
    setPage(1)
  }
  const metrics = [
    { label: 'Total clients', value: clients.length, note: 'UAE SME accounts', icon: Buildings },
    {
      label: 'Active quotes',
      value: quotes.filter(
        (q) => !q.archived && !['sold', 'lost', 'withdrawn', 'declined'].includes(q.status),
      ).length,
      note: 'Across all stages',
      icon: FileText,
    },
    {
      label: 'Pending review',
      value: count(groups[2]) + count(groups[3]),
      note: 'Submitted & MAF',
      icon: Clock,
    },
    {
      label: 'Bound & accepted',
      value: count(groups[4]),
      note: 'Ready for policy',
      icon: CheckCircle,
    },
  ]
  return (
    <div className="directory-page">
      <DirectoryStyles />
      <BrokerPageHeading
        eyebrow="Book of business"
        title="Clients"
        subtitle="Companies you have quoted, grouped by trade licence"
        actions={
          <Button icon={PlusIcon} onClick={() => navigate('/quotes/type')}>
            New client quote
          </Button>
        }
      />
      <section className="directory-kpis" aria-label="Client portfolio summary">
        {metrics.map(({ label, value, note, icon: Icon }) => (
          <div key={label} className="directory-kpi">
            <div>
              <small>{label.toUpperCase()}</small>
              <strong>{value}</strong>
              <small>{note}</small>
            </div>
            <span className="directory-icon">
              <Icon aria-hidden />
            </span>
          </div>
        ))}
      </section>
      <section className="directory-card">
        <div className="px-4 pt-2">
          <Tabs
            label="Client status"
            wrap
            tabs={groups.map((g) => ({ id: g.id, label: g.label, count: count(g) }))}
            value={status}
            onChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
          />
        </div>
        <div className="directory-toolbar">
          <div>
            <SearchInput
              className="directory-search"
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Search company, trade licence, or contact..."
              label="Search clients"
            />
            <QuoteFilterSelect
              compact
              label="All industries"
              icon={<Briefcase />}
              value={industry}
              options={[
                { value: '', label: 'All industries' },
                ...[...new Set(clients.map((c) => c.latest.industry))]
                  .sort()
                  .map((value) => ({ value, label: value })),
              ]}
              onChange={(value) => {
                setIndustry(value)
                setPage(1)
              }}
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={DownloadIcon}
            onClick={() =>
              downloadText(
                'clients.csv',
                '\uFEFF' +
                  encodeCsv([
                    [
                      'Company',
                      'Trade licence',
                      'Industry',
                      'Primary contact',
                      'Email',
                      'Quotes',
                      'Latest status',
                    ],
                    ...filtered.map((c) => [
                      c.latest.company,
                      c.latest.tradeLicence,
                      c.latest.industry,
                      c.latest.contact.name,
                      c.latest.contact.email,
                      c.quotes.length,
                      c.latest.status,
                    ]),
                  ]),
              )
            }
          >
            Export CSV
          </Button>
        </div>
        <ResultState
          state={state}
          retry={retry}
          empty={
            <EmptyState title="No clients yet" body="Clients are added when you create a quote." />
          }
        >
          {filtered.length ? (
            <div className="directory-table-scroll">
              <table className="directory-table">
                <thead>
                  <tr>
                    {[
                      [Buildings, 'Company'],
                      [SealCheck, 'Trade licence'],
                      [Briefcase, 'Industry'],
                      [User, 'Primary contact'],
                      [Stack, 'Quotes'],
                      [Pulse, 'Latest status'],
                      [ArrowUpRight, 'Action'],
                    ].map(([Icon, label]) => {
                      const I = Icon as typeof Buildings
                      return (
                        <th key={String(label)} className="wf-th">
                          <DirectoryColumn icon={<I aria-hidden />}>
                            {String(label)}
                          </DirectoryColumn>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice((current - 1) * 8, current * 8).map((client) => (
                    <tr key={client.id}>
                      <td className="wf-td">{client.latest.company}</td>
                      <td className="wf-td">{client.latest.tradeLicence || '—'}</td>
                      <td className="wf-td">{client.latest.industry}</td>
                      <td className="wf-td">
                        {client.latest.contact.name}
                        <small>{client.latest.contact.email}</small>
                      </td>
                      <td className="wf-td directory-number">{client.quotes.length}</td>
                      <td className="wf-td">
                        <QuoteStatusBadge status={client.latest.status} />
                      </td>
                      <td className="wf-td directory-action">
                        <Button
                          size="sm"
                          variant="ghost"
                          iconRight={ArrowUpRight}
                          onClick={() => navigate(quotePath(client.latest))}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No matching clients"
              body="Adjust your search or status filter to see more accounts."
              action={
                <Button size="sm" variant="secondary" onClick={reset}>
                  Reset filters
                </Button>
              }
            />
          )}
        </ResultState>
        <DirectoryPagination
          page={current}
          total={filtered.length}
          onPage={setPage}
          noun="clients"
        />
      </section>
    </div>
  )
}
