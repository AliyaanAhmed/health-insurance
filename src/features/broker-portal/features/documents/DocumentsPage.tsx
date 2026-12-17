import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayersIcon as Files,
  FileTextIcon as FileText,
  PaperclipIcon as Paperclip,
  BuildingComplexIcon as Buildings,
  CalendarDaysIcon as CalendarBlank,
  BadgeCheckIcon as Tag,
  DownloadIcon as DownloadSimple,
  LibraryIcon as FolderSimple,
  ClipboardListIcon as ClipboardText,
  StethoscopeIcon as FirstAidKit,
  ShieldCheckIcon as Scales,
  ArrowUpDownIcon as ArrowsDownUp,
} from '../../components/icons'
import { useBroker } from '../../state/BrokerProvider'
import { useDemoView } from '../../hooks/useDemoView'
import { useToast } from '../../components/ui/ToastProvider'
import { BrokerPageHeading } from '../../components/layout/BrokerLayout'
import { ResultState } from '../../components/ui/ResultState'
import { EmptyState } from '../../components/ui/Feedback'
import { SearchInput } from '../../components/ui/Fields'
import { formatDate } from '../../lib/formatters'
import { Button } from '../../components/ui/Button'
import {
  DirectoryStyles,
  DirectoryTabs,
  DirectoryPagination,
  DirectoryColumn,
} from '../../components/shared/DirectoryWorkspace/DirectoryWorkspace'
import { QuoteFilterSelect } from '../quotes/components/QuoteFilterSelect/QuoteFilterSelect'
import { downloadText, encodeCsv } from '../../lib/downloads'
import { censusTemplateCsv, censusTemplateFileName } from '../quotes/model/censusTemplate'

const templates = [
  {
    name: 'Census template (.csv)',
    detail: 'CSV · Member import template',
    icon: FileText,
    census: true,
  },
  {
    name: 'Medical application form (MAF)',
    detail: 'Member application forms',
    icon: ClipboardText,
  },
  { name: 'Network list · Nextcare', detail: 'Provider network document', icon: FirstAidKit },
  { name: 'Network list · NAS', detail: 'Provider network document', icon: FirstAidKit },
  { name: 'Network list · GlobeMed', detail: 'Provider network document', icon: FirstAidKit },
  { name: 'Terms & conditions', detail: 'Policy reference document', icon: Scales },
]
export function DocumentsPage() {
  const { quotes } = useBroker()
  const { state, retry } = useDemoView()
  const notify = useToast()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [client, setClient] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const files = quotes
    .filter((q) => !q.archived)
    .flatMap((q) => [
      ...(q.pricing
        ? [
            {
              id: `${q.id}-proposal`,
              name: `Quote ${q.id} v${q.version}.pdf`,
              type: 'Quote PDF',
              company: q.company,
              at: q.generatedAt ?? q.updatedAt,
              quoteId: q.id,
              size: 'Generated proposal',
            },
          ]
        : []),
      ...q.attachments.map((file, index) => ({
        id: `${q.id}-attachment-${index}`,
        name: file.name,
        type: file.type ?? 'Attachment',
        company: q.company,
        at: q.updatedAt,
        quoteId: q.id,
        size: file.size,
      })),
      ...(q.censusFile && !q.attachments.some((file) => file.name === q.censusFile?.name)
        ? [
            {
              id: `${q.id}-census`,
              name: q.censusFile.name,
              type: 'Census',
              company: q.company,
              at: q.updatedAt,
              quoteId: q.id,
              size: `${Math.max(1, Math.round(q.censusFile.size / 1024))} KB`,
            },
          ]
        : []),
    ])
  const types = [
    'all',
    'Quote PDF',
    'Trade licence',
    'Census',
    ...new Set(
      files
        .map((file) => file.type)
        .filter((value) => !['Quote PDF', 'Trade licence', 'Census'].includes(value)),
    ),
  ]
  const filtered = files
    .filter(
      (file) =>
        (type === 'all' || type === file.type) &&
        (!client || client === file.company) &&
        `${file.name} ${file.company}`.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'name'
        ? a.name.localeCompare(b.name)
        : sort === 'oldest'
          ? Number(a.at) - Number(b.at)
          : Number(b.at) - Number(a.at),
    )
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / 8)))
  const reset = () => {
    setSearch('')
    setType('all')
    setClient('')
    setPage(1)
  }
  return (
    <div className="directory-page">
      <DirectoryStyles />
      <BrokerPageHeading
        eyebrow="Files"
        title="Documents"
        subtitle="Templates and files across your quotes"
        actions={
          <div className="directory-counts">
            <span>
              <Files aria-hidden />
              {files.length} files
            </span>
            <span>
              <FileText aria-hidden />
              {files.filter((f) => f.type === 'Quote PDF').length} Quote PDFs
            </span>
            <span>
              <Paperclip aria-hidden />
              {files.filter((f) => f.type !== 'Quote PDF').length} Attachments
            </span>
          </div>
        }
      />
      <div className="directory-doc-layout">
        <section className="directory-card">
          <DirectoryTabs
            value={type}
            onChange={(value) => {
              setType(value)
              setPage(1)
            }}
            items={types.map((value) => ({
              id: value,
              label: value === 'all' ? 'All files' : value,
              count:
                value === 'all' ? files.length : files.filter((file) => file.type === value).length,
            }))}
          />
          <div className="directory-toolbar">
            <div>
              <SearchInput
                className="directory-search"
                label="Search filename or client"
                placeholder="Search filename or client..."
                value={search}
                onChange={(value) => {
                  setSearch(value)
                  setPage(1)
                }}
              />
              <QuoteFilterSelect
                compact
                label="All clients"
                icon={<Buildings />}
                value={client}
                options={[
                  { value: '', label: 'All clients' },
                  ...[...new Set(files.map((file) => file.company))]
                    .sort()
                    .map((value) => ({ value, label: value })),
                ]}
                onChange={(value) => {
                  setClient(value)
                  setPage(1)
                }}
              />
            </div>
            <QuoteFilterSelect
              compact
              label="Sort documents"
              icon={<ArrowsDownUp />}
              value={sort}
              options={[
                { value: 'newest', label: 'Newest first' },
                { value: 'oldest', label: 'Oldest first' },
                { value: 'name', label: 'Filename A–Z' },
              ]}
              onChange={(value) => {
                setSort(value)
                setPage(1)
              }}
            />
          </div>
          <ResultState
            state={state}
            retry={retry}
            empty={
              <EmptyState title="No documents yet" body="Quote PDFs and uploads appear here." />
            }
          >
            {filtered.length ? (
              <div className="directory-table-scroll">
                <table className="directory-table">
                  <thead>
                    <tr>
                      {[
                        [FileText, 'Document'],
                        [Tag, 'Type'],
                        [Buildings, 'Client'],
                        [CalendarBlank, 'Date'],
                        [DownloadSimple, 'Action'],
                      ].map(([Icon, label]) => {
                        const I = Icon as typeof FileText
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
                    {filtered.slice((current - 1) * 8, current * 8).map((file) => (
                      <tr key={file.id}>
                        <td className="wf-td">
                          {file.name}
                          <small>{file.size}</small>
                        </td>
                        <td className="wf-td">
                          <span className="directory-type">{file.type}</span>
                        </td>
                        <td className="wf-td">{file.company}</td>
                        <td className="wf-td">{formatDate(file.at)}</td>
                        <td className="wf-td directory-action">
                          <Button
                            size="sm"
                            variant="ghost"
                            icon={DownloadSimple}
                            onClick={() => {
                              if (file.type === 'Quote PDF')
                                navigate(`/quotes/${file.quoteId}/proposal`)
                              else if (file.type === 'Census') {
                                const quote = quotes.find((q) => q.id === file.quoteId)
                                if (quote) {
                                  downloadText(
                                    file.name.replace(/\.xlsx$/i, '.csv'),
                                    '\uFEFF' +
                                      encodeCsv([
                                        [
                                          'Employee No',
                                          'Employee Name',
                                          'Relation',
                                          'Date of Birth (DD-MM-YYYY)',
                                          'Gender',
                                          'Marital Status',
                                          'Nationality',
                                          'Visa Issuance Emirate',
                                          'Category',
                                          'Member Type (HSB/LSB)',
                                        ],
                                        ...quote.census.map((m) => [
                                          m.employeeNo,
                                          m.name,
                                          m.relation,
                                          m.dob,
                                          m.gender,
                                          m.marital,
                                          m.nationality,
                                          m.visaEmirate,
                                          m.category,
                                          m.memberType,
                                        ]),
                                      ]),
                                  )
                                }
                              } else {
                                navigate(`/quotes/${file.quoteId}?tab=documents`)
                                notify(
                                  'Open the quote document to access its available file.',
                                  'info',
                                )
                              }
                            }}
                          >
                            {file.type === 'Quote PDF'
                              ? 'Preview PDF'
                              : file.type === 'Census'
                                ? 'Download'
                                : 'View file'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No matching documents"
                body="Try clearing your search or switching document type."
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
            noun="documents"
          />
        </section>
        <aside className="directory-card directory-templates">
          <h2>
            <FolderSimple aria-hidden />
            Templates <small className="text-caption text-muted">6 files</small>
          </h2>
          {templates.map(({ name, detail, icon: Icon, census }) => (
            <button
              key={name}
              className="directory-template"
              type="button"
              onClick={() =>
                census
                  ? downloadText(censusTemplateFileName, '\uFEFF' + censusTemplateCsv)
                  : notify(`${name} has no downloadable source configured yet.`, 'info')
              }
            >
              <span className="directory-icon">
                <Icon aria-hidden />
              </span>
              <div>
                {name}
                <small>{detail}</small>
              </div>
              <DownloadSimple aria-hidden />
            </button>
          ))}
        </aside>
      </div>
    </div>
  )
}
