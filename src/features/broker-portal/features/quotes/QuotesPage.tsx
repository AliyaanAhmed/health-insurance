import { categoryDefaults, emirates, getPlan, planTiers } from '../../data/planCatalog'
import { DashboardLoader } from '../../../../components/ui/DashboardLoader'
import { useBroker } from '../../state/BrokerProvider'
import type { BrokerQuote } from '../../state/BrokerProvider'
import { useToast } from '../../components/ui/ToastProvider'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useDemoView } from '../../hooks/useDemoView'
import * as React from 'react'
import {
  formatAed,
  formatDate,
  formatNumber,
  fromIsoDate,
  relativeTime,
} from '../../lib/formatters'
import { isExpiring, quotePath } from '../../model/quoteNavigation'
import { quoteStatusGroups } from '../../data/demoQuotes'
import { downloadText, encodeCsv } from '../../lib/downloads'
import {
  ArchiveIcon,
  ArrowUpDownIcon,
  ChevronDownIcon,
  CloseIcon,
  Columns3Icon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  FunnelIcon,
  PencilIcon,
  PlusIcon,
} from '../../components/icons'
import { BrokerPageHeading } from '../../components/layout/BrokerLayout'
import { Button } from '../../components/ui/Button'
import { Pagination, Tabs } from '../../components/ui/Navigation'
import { Checkbox, SearchInput } from '../../components/ui/Fields'
import { ConfirmDialog, DropdownMenu } from '../../components/ui/Overlay'
import {
  EmptyState,
  ErrorState,
  QuoteStatusBadge,
} from '../../components/ui/Feedback'
import { QuoteFilterSelect } from './components/QuoteFilterSelect/QuoteFilterSelect'
import quoteFilterStyles from './components/QuoteFilterSelect/styles/dropdown.css?inline'
import { QuoteDateFilter } from './components/QuoteDateFilter/QuoteDateFilter'
import quoteDateStyles from './components/QuoteDateFilter/styles/calendar.css?inline'
import { QuotesTableFrame } from './components/QuotesTableFrame/QuotesTableFrame'
const quoteColumns = [
  { id: 'id', label: 'Quote ID', locked: true },
  { id: 'company', label: 'Company', locked: true },
  { id: 'industry', label: 'Industry', hidden: true },
  { id: 'members', label: 'Employees' },
  { id: 'start', label: 'Effective date' },
  { id: 'plans', label: 'Plans' },
  { id: 'premium', label: 'Monthly premium' },
  { id: 'status', label: 'Status', locked: true },
  { id: 'updated', label: 'Updated' },
]
const defaultFilters = (e: BrokerQuote) =>
  e.census.length ? e.census.filter((t) => t.relation === 'Employee').length : e.estMembers
const csvFields = [
  { value: 'updated', label: 'Last updated (newest)' },
  { value: 'updated-oldest', label: 'Last updated (oldest)' },
  { value: 'start', label: 'Effective date (soonest)' },
  { value: 'premium', label: 'Premium (highest)' },
  { value: 'company', label: 'Company (A–Z)' },
]
const tpaOptions = [
  { value: '', label: 'All TPAs' },
  ...planTiers.map(({ id, name }) => ({ value: id, label: name })),
]
const emirateOptions = [
  { value: '', label: 'All emirates' },
  ...emirates.map((name) => ({ value: name, label: name })),
]
const filterQuotes = (e: BrokerQuote) => {
  var t
  return (t = categoryDefaults.find((r) => r.id === e.productGroup)) == null ? undefined : t.tpa
}
const sortQuotes = (e: BrokerQuote) =>
  e.categories
    .map((t) => {
      var r
      return `${t.letter}: ${((r = getPlan(t.planId)) == null ? undefined : r.name) ?? '—'}`
    })
    .join(' · ')
export const quotePageSizes = quotePath
export function QuotesPage() {
  var de
  const { quotes, duplicateQuote, updateQuote } = useBroker()
  const notify = useToast()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { state, retry } = useDemoView()
  const statusTab = searchParams.get('tab') || 'all'
  const [search, setSearch] = React.useState(searchParams.get('q') || '')
  const [filtersOpen, setFiltersOpen] = React.useState(false)
  const [filters, setFilters] = React.useState({
    tpa: '',
    emirate: '',
    from: '',
    to: '',
    expiring: searchParams.get('filter') === 'expiring',
  })
  const [sortOrder, setSortOrder] = React.useState('updated')
  const [visibleColumns, setVisibleColumns] = React.useState(
    quoteColumns.filter((T) => !T.hidden).map((T) => T.id),
  )
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  const [pageNumber, setPageNumber] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [archiveTarget, setArchiveTarget] = React.useState<{ ids: string[]; label: string } | null>(
    null,
  )
  React.useEffect(() => {
    setSearch(searchParams.get('q') || '')
  }, [searchParams])
  React.useEffect(() => {
    setPageNumber(1)
  }, [statusTab, search, filters, pageSize])
  const activeQuotes = state === 'empty' ? [] : quotes.filter((T) => !T.archived)
  const matchedQuotes = React.useMemo(
    () =>
      activeQuotes.filter((T) => {
        const D = search.trim().toLowerCase()
        return !(
          (D && !T.company.toLowerCase().includes(D) && !T.id.toLowerCase().includes(D)) ||
          (filters.tpa && filterQuotes(T) !== filters.tpa) ||
          (filters.emirate && !T.categories.some((q) => q.emirate === filters.emirate)) ||
          (filters.from && Number(T.startDate) < Number(fromIsoDate(filters.from))) ||
          (filters.to && Number(T.startDate) > Number(fromIsoDate(filters.to))) ||
          (filters.expiring && !isExpiring(T))
        )
      }),
    [activeQuotes, search, filters],
  )
  const countsByStatus = Object.fromEntries(
    quoteStatusGroups.map((T) => [T.id, matchedQuotes.filter((D) => T.match(D.status)).length]),
  )
  const sortedQuotes = React.useMemo(() => {
    const T = quoteStatusGroups.find((g) => g.id === statusTab) ?? quoteStatusGroups[0]
    const D = matchedQuotes.filter((g) => T.match(g.status))
    const sorts: Record<string, (a: BrokerQuote, b: BrokerQuote) => number> = {
      updated: (g, L) => L.updatedAt.getTime() - g.updatedAt.getTime(),
      'updated-oldest': (g, L) => g.updatedAt.getTime() - L.updatedAt.getTime(),
      start: (g, L) => Number(g.startDate) - Number(L.startDate),
      premium: (g, L) => {
        var J
        var he
        return (
          (((J = L.pricing) == null ? undefined : J.total) ?? 0) -
          (((he = g.pricing) == null ? undefined : he.total) ?? 0)
        )
      },
      company: (g, L) => g.company.localeCompare(L.company),
    }
    return [...D].sort(sorts[sortOrder])
  }, [matchedQuotes, statusTab, sortOrder])
  const pageCount = Math.max(1, Math.ceil(sortedQuotes.length / pageSize))
  const quotesOnPage = sortedQuotes.slice((pageNumber - 1) * pageSize, pageNumber * pageSize)
  const filterLabels = [
    filters.tpa &&
      `TPA: ${(de = planTiers.find((T) => T.id === filters.tpa)) == null ? undefined : de.name}`,
    filters.emirate && `Emirate: ${filters.emirate}`,
    filters.from && `From ${filters.from}`,
    filters.to && `To ${filters.to}`,
    filters.expiring && 'Expiring in 30 days',
  ].filter((label): label is string => typeof label === 'string' && label.length > 0)
  const isColumnVisible = (T: string) => visibleColumns.includes(T)
  const allOnPageSelected =
    quotesOnPage.length > 0 && quotesOnPage.every((T) => selectedIds.includes(T.id))
  const exportQuotes = (T: readonly BrokerQuote[]) => {
    const D = [
      'Quote ID',
      'Company',
      'Employees',
      'Effective date',
      'Plans',
      'Monthly premium (AED)',
      'Status',
      'Updated',
    ]
    const q = T.map((g) => [
      g.id,
      g.company,
      defaultFilters(g),
      formatDate(g.startDate),
      sortQuotes(g),
      g.pricing ? g.pricing.monthly.toFixed(2) : '',
      g.status,
      formatDate(g.updatedAt),
    ])
    downloadText('quotes.csv', encodeCsv([D, ...q]))
    notify(`Exported ${T.length} quote${T.length === 1 ? '' : 's'} to CSV`)
  }
  const quoteActions = (T: BrokerQuote) => [
    { label: 'View', icon: EyeIcon, onClick: () => navigate(`/quotes/${T.id}`) },
    {
      label: 'Continue',
      icon: PencilIcon,
      disabled: !['draft', 'in_progress'].includes(T.status),
      onClick: () => navigate(`/quotes/${T.id}/edit`),
    },
    {
      label: 'Duplicate',
      icon: CopyIcon,
      onClick: () => {
        const D = duplicateQuote(T.id)
        if (D) notify(`Duplicated as ${D.id}`)
      },
    },
    {
      label: 'Download proposal',
      icon: DownloadIcon,
      disabled: !T.pricing,
      onClick: () => navigate(`/quotes/${T.id}/proposal`),
    },
    { divider: true, key: 'd' },
    {
      label: 'Archive',
      icon: ArchiveIcon,
      danger: true,
      onClick: () => setArchiveTarget({ ids: [T.id], label: T.company }),
    },
  ]
  return (
    <>
      <style>{[quoteFilterStyles, quoteDateStyles].join('\n')}</style>
      <BrokerPageHeading
        eyebrow="Pipeline"
        title="Quotes"
        subtitle="All SME group medical quotes for Direct Sales Two"
        actions={
          <Button icon={PlusIcon} onClick={() => navigate('/quotes/type')}>
            {'Create quote'}
          </Button>
        }
      />
      <div className="wf-card">
        <div className="px-4 pt-2">
          <Tabs
            label="Quote status"
            wrap
            value={statusTab}
            onChange={(T) => {
              searchParams.set('tab', T)
              setSearchParams(searchParams)
              setSelectedIds([])
            }}
            tabs={quoteStatusGroups.map((T) => ({
              id: T.id,
              label: T.label,
              count: state === 'loading' ? undefined : countsByStatus[T.id],
            }))}
          />
        </div>
        <div className="quote-toolbar border-b border-line p-4">
          <SearchInput
            className="quote-search w-full sm:w-72"
            value={search}
            onChange={setSearch}
            placeholder="Company name or quote ID"
            label="Search quotes"
          />
          <Button
            variant={filtersOpen || filterLabels.length ? 'secondary' : 'ghost'}
            icon={FunnelIcon}
            iconRight={ChevronDownIcon}
            className="quote-filter-toggle"
            onClick={() => setFiltersOpen((T) => !T)}
            aria-expanded={filtersOpen}
          >
            <span>Filters</span>
            {filterLabels.length > 0 && <span className="quote-filter-count">{filterLabels.length}</span>}
          </Button>
          <QuoteFilterSelect
            label="Sort by"
            value={sortOrder}
            options={csvFields}
            onChange={setSortOrder}
            compact
            icon={<ArrowUpDownIcon className="h-4 w-4" aria-hidden />}
          />
          <div className="ms-auto flex items-center gap-2">
            <DropdownMenu
              label="Choose columns"
              trigger={({ toggle, open }) => (
                <Button variant="ghost" icon={Columns3Icon} onClick={toggle} aria-expanded={open}>
                  {'Columns'}
                </Button>
              )}
            >
              {() => (
                <div className="w-56 space-y-2 p-3">
                  {quoteColumns.map((T) => (
                    <Checkbox
                      key={T.id}
                      label={T.label}
                      checked={isColumnVisible(T.id)}
                      disabled={T.locked}
                      onChange={(D) =>
                        setVisibleColumns((q) => (D ? [...q, T.id] : q.filter((g) => g !== T.id)))
                      }
                    />
                  ))}
                </div>
              )}
            </DropdownMenu>
            <Button
              variant="secondary"
              icon={DownloadIcon}
              onClick={() => exportQuotes(sortedQuotes)}
              disabled={!sortedQuotes.length}
            >
              {'Export CSV'}
            </Button>
          </div>
        </div>
        {filtersOpen && (
          <div className="quote-filters-panel">
            <QuoteFilterSelect
              label="TPA"
              value={filters.tpa}
              onChange={(tpa) => setFilters((current) => ({ ...current, tpa }))}
              options={tpaOptions}
            />
            <QuoteFilterSelect
              label="Emirate"
              value={filters.emirate}
              onChange={(emirate) => setFilters((current) => ({ ...current, emirate }))}
              options={emirateOptions}
            />
            <QuoteDateFilter
              label="Effective date from"
              value={filters.from}
              onChange={(from) => setFilters((current) => ({ ...current, from }))}
            />
            <QuoteDateFilter
              label="Effective date to"
              value={filters.to}
              onChange={(to) => setFilters((current) => ({ ...current, to }))}
            />
            <div className="flex min-w-0 flex-col justify-end gap-2">
              <label className="quote-filter-checkbox">
                <input
                  type="checkbox"
                  checked={filters.expiring}
                  onChange={(event) =>
                    setFilters((current) => ({ ...current, expiring: event.target.checked }))
                  }
                />
                <span>Expiring in 30 days</span>
              </label>
            </div>
          </div>
        )}
        {filterLabels.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2">
            {filterLabels.map((T) => (
              <span key={T} className="rounded-pill bg-wf-50 px-2 py-1 text-caption">
                {T}
              </span>
            ))}
            <button
              type="button"
              className="text-caption font-medium text-primary hover:underline"
              onClick={() =>
                setFilters({ tpa: '', emirate: '', from: '', to: '', expiring: false })
              }
            >
              {'Clear filters'}
            </button>
          </div>
        )}
        {selectedIds.length > 0 && (
          <div
            className="flex items-center gap-3 border-b border-line bg-primary-soft px-4 py-2"
            role="region"
            aria-label="Bulk actions"
          >
            <span className="text-body font-medium">
              {selectedIds.length}
              {' selected'}
            </span>
            <Button
              size="sm"
              variant="secondary"
              icon={DownloadIcon}
              onClick={() => exportQuotes(quotes.filter((T) => selectedIds.includes(T.id)))}
            >
              {'Export'}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon={ArchiveIcon}
              onClick={() =>
                setArchiveTarget({ ids: selectedIds, label: `${selectedIds.length} quotes` })
              }
            >
              {'Archive'}
            </Button>
            <button
              type="button"
              className="ms-auto flex items-center gap-1 text-caption"
              onClick={() => setSelectedIds([])}
            >
              <CloseIcon className="h-4 w-4" />
              {' Clear selection'}
            </button>
          </div>
        )}
        {state === 'loading' ? (
          <DashboardLoader inline label="Loading quotes" />
        ) : state === 'error' ? (
          <ErrorState title="Couldn’t load quotes" onRetry={retry} />
        ) : activeQuotes.length === 0 ? (
          <EmptyState
            title="No quotes yet"
            body="Create a quote to price SME group medical cover for a client."
            action={
              <Button icon={PlusIcon} onClick={() => navigate('/quotes/type')}>
                {'Create your first quote'}
              </Button>
            }
          />
        ) : sortedQuotes.length === 0 ? (
          <EmptyState
            title="No quotes match"
            body="Try a different search, tab or filter."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('')
                  setFilters({ tpa: '', emirate: '', from: '', to: '', expiring: false })
                  searchParams.set('tab', 'all')
                  setSearchParams(searchParams)
                }}
              >
                {'Reset search and filters'}
              </Button>
            }
          />
        ) : (
          <>
            <QuotesTableFrame>
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="wf-th w-10">
                      <input
                        type="checkbox"
                        aria-label="Select all on this page"
                        checked={allOnPageSelected}
                        onChange={(T) =>
                          setSelectedIds(
                            T.target.checked
                              ? [...new Set([...selectedIds, ...quotesOnPage.map((D) => D.id)])]
                              : selectedIds.filter((D) => !quotesOnPage.some((q) => q.id === D)),
                          )
                        }
                        className="accent-accent"
                      />
                    </th>
                    {quoteColumns
                      .filter((T) => isColumnVisible(T.id))
                      .map((T) => (
                        <th
                          key={T.id}
                          className={`wf-th ${['members', 'premium'].includes(T.id) ? 'text-end' : ''}`}
                        >
                          {T.label}
                        </th>
                      ))}
                    <th className="wf-th w-12">
                      <span className="sr-only">{'Actions'}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {quotesOnPage.map((T) => (
                    <tr
                      key={T.id}
                      className={`cursor-pointer hover:bg-canvas ${selectedIds.includes(T.id) ? 'bg-primary-soft' : ''}`}
                      onClick={() => navigate(quotePageSizes(T))}
                    >
                      <td className="wf-td" onClick={(D) => D.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Select ${T.company}`}
                          checked={selectedIds.includes(T.id)}
                          onChange={(D) =>
                            setSelectedIds((q) =>
                              D.target.checked ? [...q, T.id] : q.filter((g) => g !== T.id),
                            )
                          }
                          className="accent-accent"
                        />
                      </td>
                      {isColumnVisible('id') && (
                        <td className="wf-td whitespace-nowrap font-mono text-caption">
                          <a
                            href={`#${quotePageSizes(T)}`}
                            onClick={(D) => {
                              D.preventDefault()
                              D.stopPropagation()
                              navigate(quotePageSizes(T))
                            }}
                            className="quote-id-pill"
                          >
                            {T.id}
                          </a>
                        </td>
                      )}
                      {isColumnVisible('company') && (
                        <td className="wf-td min-w-[220px]">
                          <span className="font-medium">{T.company}</span>
                        </td>
                      )}
                      {isColumnVisible('industry') && (
                        <td className="wf-td text-muted">{T.industry}</td>
                      )}
                      {isColumnVisible('members') && (
                        <td className="wf-td num">
                          {formatNumber(defaultFilters(T))}
                          <span className="block text-caption text-muted">
                            {T.pricing ? `${formatNumber(T.pricing.members)} lives` : ''}
                          </span>
                        </td>
                      )}
                      {isColumnVisible('start') && (
                        <td className="wf-td whitespace-nowrap">{formatDate(T.startDate)}</td>
                      )}
                      {isColumnVisible('plans') && (
                        <td className="wf-td min-w-[180px] text-caption">{sortQuotes(T)}</td>
                      )}
                      {isColumnVisible('premium') && (
                        <td className="wf-td num">
                          {T.pricing ? formatAed(T.pricing.monthly, { dp: 0 }) : '—'}
                        </td>
                      )}
                      {isColumnVisible('status') && (
                        <td className="wf-td">
                          <QuoteStatusBadge status={T.status} />
                        </td>
                      )}
                      {isColumnVisible('updated') && (
                        <td className="wf-td whitespace-nowrap text-muted">
                          {relativeTime(T.updatedAt)}
                        </td>
                      )}
                      <td className="wf-td" onClick={(D) => D.stopPropagation()}>
                        <DropdownMenu label={`Actions for ${T.company}`} items={quoteActions(T)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </QuotesTableFrame>
            <Pagination
              page={pageNumber}
              pageCount={pageCount}
              onPage={setPageNumber}
              pageSize={pageSize}
              onPageSize={setPageSize}
              total={sortedQuotes.length}
            />
          </>
        )}
      </div>
      <ConfirmDialog
        open={!!archiveTarget}
        onClose={() => setArchiveTarget(null)}
        danger
        confirmLabel="Archive"
        title="Archive quotes?"
        body={`Archive ${archiveTarget == null ? undefined : archiveTarget.label}? Archived quotes are hidden from lists but kept for audit. You can restore them from Settings.`}
        onConfirm={() => {
          if (!archiveTarget) return
          archiveTarget.ids.forEach((T) => updateQuote(T, { archived: true }))
          notify(`Archived ${archiveTarget.label}`)
          setSelectedIds([])
          setArchiveTarget(null)
        }}
      />
    </>
  )
}
