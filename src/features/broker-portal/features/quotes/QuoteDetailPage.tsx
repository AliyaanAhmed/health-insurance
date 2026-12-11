import { QuoteJourney } from './detail/components/QuoteJourney'
import { buildQuoteTimeline } from './detail/model/quoteJourney'
import { QuoteMaf } from './detail/components/QuoteMaf'
import detailStyles from './detail/styles/quote-detail.css?inline'
import { QuoteOverview } from './detail/components/QuoteOverview'
import { QuoteVersionHistory } from './detail/components/QuoteVersionHistory'
import { QuoteDocuments } from './detail/components/QuoteDocuments'
import { QuotePlansPricing } from './detail/components/QuotePlansPricing'
import { QuoteCensus } from './detail/components/QuoteCensus'
import { QuoteCompany } from './detail/components/QuoteCompany'
import { demoRoles } from '../../data/demoQuotes'
import { formatTpa } from '../../data/planCatalog'
import { formatAed, formatDate, formatDateTime } from '../../lib/formatters'
import {
  EmptyState,
  ErrorState,
  ImagePlaceholder,
  LoadingTable,
  QuoteStatusBadge,
} from '../../components/ui/Feedback'
import { DetailItem } from '../../components/ui/PageLayout'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useBroker } from '../../state/BrokerProvider'
import type { BrokerQuote } from '../../state/BrokerProvider'
import { useDemoView } from '../../hooks/useDemoView'
import { useToast } from '../../components/ui/ToastProvider'
import * as React from 'react'
import { useAssistantContext } from './wizard/QuoteWizardPage'
import { Button } from '../../components/ui/Button'
import { Breadcrumb, Tabs } from '../../components/ui/Navigation'
import {
  CopyIcon,
  DownloadIcon,
  MailIcon,
  PaperclipIcon,
  PencilIcon,
  SendIcon,
  SparklesIcon,
  Undo2Icon,
} from '../../components/icons'
import { AiPill, AiResult, AiSuggestion } from '../../components/ai/AiFeedback'
import { draftProposalEmail, draftProposalSummary, summarizeVersions } from './model/aiSuggestions'
import { ConfirmDialog, Dialog } from '../../components/ui/Overlay'
import { TextArea, TextInput } from '../../components/ui/Fields'
type ProposalMessage = { to: string; cc: string; subject: string; body: string }
type ActivityEntry = {
  id: string
  text: string
  at: Date | null
  author: string | null
  ai?: boolean
  completed?: boolean
  premium?: { old: number; new: number | null } | null
}

function ProposalPreview({ q }: { q: BrokerQuote }) {
  const t = q.pricing
  return (
    <div className="mx-auto max-w-2xl border border-line bg-white p-8 shadow-sm">
      <div className="flex items-start justify-between">
        <ImagePlaceholder className="h-10 w-28" label="" />
        <div className="text-end text-caption text-muted">
          <p>
            {'Proposal · '}
            {q.id}
            {' /'}
            {q.version}
          </p>
          <p>
            {'Issued '}
            {formatDate(q.generatedAt)}
            {' · valid to '}
            {formatDate(q.validUntil)}
          </p>
        </div>
      </div>
      <h2 className="mt-6">{'SME Group Medical proposal'}</h2>
      <p className="text-muted">
        {'Prepared for '}
        {q.company}
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-4 text-caption">
        <DetailItem
          label="Policy period"
          value={`${formatDate(q.startDate)} – ${formatDate(q.endDate)}`}
        />
        <DetailItem label="Members" value={t == null ? undefined : t.members} />
        <DetailItem label="Categories" value={q.categoryCount} />
      </dl>
      <table className="mt-4 w-full text-caption">
        <thead>
          <tr>
            <th className="wf-th">{'Category'}</th>
            <th className="wf-th">{'Plan'}</th>
            <th className="wf-th text-end">{'Members'}</th>
            <th className="wf-th text-end">{'Premium'}</th>
          </tr>
        </thead>
        <tbody>
          {t == null
            ? undefined
            : t.categories.map((r) => {
                var a
                var s
                return (
                  <tr key={r.letter}>
                    <td className="wf-td">{r.letter}</td>
                    <td className="wf-td">
                      {formatTpa((a = r.plan) == null ? undefined : a.tpa)}
                      {' · '}
                      {(s = r.plan) == null ? undefined : s.name}
                    </td>
                    <td className="wf-td num">{r.members}</td>
                    <td className="wf-td num">{formatAed(r.premium)}</td>
                  </tr>
                )
              })}
        </tbody>
      </table>
      <dl className="ms-auto mt-4 w-64 space-y-1 text-caption">
        <div className="flex justify-between">
          <dt>{'Basmah / ICP fee'}</dt>
          <dd>{formatAed(t == null ? undefined : t.icpFee)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>{'VAT 5%'}</dt>
          <dd>{formatAed(t == null ? undefined : t.vat)}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-1 font-semibold">
          <dt>{'Total annual'}</dt>
          <dd>{formatAed(t == null ? undefined : t.total)}</dd>
        </div>
      </dl>
      <div className="mt-6 space-y-2">
        {[1, 2, 3].map((r) => (
          <div key={r} className="h-2 rounded bg-wf-200" style={{ width: `${100 - r * 12}%` }} />
        ))}
      </div>
      <p className="mt-4 text-caption text-muted">
        {'Pages 2–12: table of benefits per category, terms and conditions, signature page.'}
      </p>
    </div>
  )
}
const quoteTabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'company', label: 'Company' },
  { id: 'census', label: 'Census' },
  { id: 'pricing', label: 'Plans & pricing' },
  { id: 'maf', label: 'MAF' },
  { id: 'documents', label: 'Documents' },
  { id: 'activity', label: 'Activity' },
  { id: 'messages', label: 'Messages' },
]

export function QuoteDetailPage() {
  const { id } = useParams()
  const [t, r] = useSearchParams()
  const {
    getQuote,
    broker,
    duplicateQuote,
    updateQuote,
    messages,
    addMessage,
    audit,
    quoteStorageReady,
  } = useBroker()
  const { state, retry } = useDemoView(350)
  const v = useToast()
  const b = useNavigate()
  const h = getQuote(id)
  const requestedTab = t.get('tab')
  const activeTab = quoteTabs.find(({ id }) => id === requestedTab) ?? quoteTabs[0]
  const C = activeTab.id
  const [y, p] = React.useState(false)
  const [x, N] = React.useState<ProposalMessage | null>(null)
  const [A, S] = React.useState(false)
  const [k, E] = React.useState('')
  const [_, R] = React.useState<string | null>(null)
  const $ = React.useMemo(() => (h ? (messages[h.id] ?? []) : []), [messages, h])
  const [I, U] = React.useState(false)
  useAssistantContext({ page: 'quote', quoteId: id }, [id])
  if (!h && !quoteStorageReady) return <p role="status">Loading saved quote…</p>
  if (!h)
    return (
      <EmptyState
        title="Quote not found"
        body="It may have been archived or the link is wrong."
        action={<Button onClick={() => b('/quotes')}>{'Back to quotes'}</Button>}
      />
    )
  const j = h.pricing
  const z = !['issued', 'declined', 'lost', 'accepted'].includes(h.status)
  const B = (g: string) => {
    const next = new URLSearchParams(t)
    next.set('tab', g)
    r(next)
  }
  const K = [
    ...(j
      ? [
          {
            name: `Quote ${h.id} v${h.version}.pdf`,
            type: 'Quote PDF',
            by: 'System',
            at: h.generatedAt ?? h.updatedAt,
          },
          {
            name: `Table of benefits v${h.version}.pdf`,
            type: 'TOB',
            by: 'System',
            at: h.generatedAt ?? h.updatedAt,
          },
        ]
      : []),
    ...h.attachments.map((g) => ({
      name: g.name,
      type: g.type ?? 'Attachment',
      by: broker.name,
      at: h.updatedAt,
    })),
  ]
  const activity: ActivityEntry[] = [
    ...$.filter((g) => g.event).map((entry) => ({ ...entry, completed: true })),
    ...buildQuoteTimeline(h, broker)
      .filter((g) => g.date)
      .map((g) => ({
        id: g.id,
        text: `${g.label}: ${g.comment}`,
        at: g.date,
        author: g.actor,
        completed: g.state === 'done',
      })),
    ...audit
      .filter((g) => g.quoteId === h.id)
      .map((g) => ({
        id: g.id,
        text: g.action,
        at: g.at,
        author: `${g.actor} (${g.role})`,
        ai: g.ai,
      })),
  ]
  const de = activity.sort((g, L) => Number(L.at) - Number(g.at))
  return (
    <div className="quote-detail">
      <style>{detailStyles}</style>
      <Breadcrumb
        items={[
          { label: 'Quotes', to: '/quotes' },
          ...(C === 'overview'
            ? [{ label: h.company }]
            : [
                { label: h.company, to: `/quotes/${h.id}?tab=overview` },
                { label: activeTab.label },
              ]),
        ]}
      />
      <header className="quote-detail-header mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">
            Quote journey ·{' '}
            <span className="num">
              {h.id} /{h.version}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1>{h.company}</h1>
            <QuoteStatusBadge status={h.status} />
          </div>
          <p className="mt-1 text-caption text-muted">
            {'Policy start '}
            {formatDate(h.startDate)}
            {' · '}
            {h.census.length ? `${h.census.length} members` : 'No census'}
            {h.validUntil ? ` · Valid until ${formatDate(h.validUntil)}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={DownloadIcon} disabled={!j} onClick={() => p(true)}>
            {'Proposal PDF'}
          </Button>
          <Button
            variant="secondary"
            icon={CopyIcon}
            onClick={() => {
              const g = duplicateQuote(h.id)
              if (!g) return
              v(`Duplicated as ${g.id}`)
              b(`/quotes/${g.id}/edit`)
            }}
          >
            {'Duplicate'}
          </Button>
          <Button
            variant="secondary"
            icon={PencilIcon}
            disabled={!z}
            onClick={() => b(`/quotes/${h.id}/edit`)}
            title={z ? 'Saves as a new version' : 'Closed quotes can’t be edited'}
          >
            {'Edit'}
          </Button>
          <Button
            variant="danger"
            icon={Undo2Icon}
            disabled={!z || h.status === 'draft'}
            onClick={() => S(true)}
          >
            {'Withdraw'}
          </Button>
        </div>
      </header>
      {state === 'loading' ? (
        <div className="wf-card">
          <LoadingTable rows={6} cols={4} />
        </div>
      ) : state === 'error' ? (
        <div className="wf-card">
          <ErrorState title="Couldn’t load this quote" onRetry={retry} />
        </div>
      ) : (
        <>
          <QuoteJourney stages={buildQuoteTimeline(h, broker)} status={h.status} />
          <div className="quote-detail-content wf-card">
            <div className="quote-detail-tabs px-4 pt-2">
              <Tabs
                label="Quote sections"
                value={C}
                onChange={B}
                tabs={quoteTabs.map((tab) => ({
                  ...tab,
                  count:
                    tab.id === 'census'
                      ? h.census.length
                      : tab.id === 'maf'
                        ? h.maf?.members.length
                        : tab.id === 'documents'
                          ? K.length
                          : tab.id === 'messages'
                            ? $.filter((message) => !message.event).length
                            : undefined,
                }))}
              />
            </div>
            <div className="quote-detail-panel" role="tabpanel" aria-labelledby={`tab-${C}`}>
              {C === 'overview' && (
                <QuoteOverview
                  quote={h}
                  onSendMaf={() => b('/quotes/' + h.id + '/maf/send')}
                  onProposal={() => p(true)}
                  onTab={B}
                />
              )}
              {C === 'company' && <QuoteCompany quote={h} broker={broker} />}
              {C === 'census' && (
                <QuoteCensus quote={h} onEdit={() => b('/quotes/' + h.id + '/edit')} />
              )}
              {C === 'pricing' && <QuotePlansPricing key={h.id} quote={h} />}
              {C === 'maf' && <QuoteMaf quote={h} />}
              {C === 'documents' && <QuoteDocuments quote={h} documents={K} />}
              {C === 'overview' && <QuoteVersionHistory key={h.id} quote={h} />}
              {C === 'activity' && (
                <ol className="quote-activity">
                  {de.map((g) => {
                    return (
                      <li key={`${g.id}${g.at}`} data-complete={g.completed || undefined}>
                        <span className="quote-activity-dot" aria-hidden />
                        <p className="font-medium">
                          {g.text} {g.ai && <AiPill>{'AI-assisted'}</AiPill>}
                        </p>
                        {g.premium?.old && (
                          <p className="text-caption">
                            <span className="text-muted line-through">
                              {formatAed(g.premium.old)}
                            </span>
                            {' → '}
                            <span className="font-medium">
                              {formatAed(j == null ? undefined : j.total)}
                            </span>
                          </p>
                        )}
                        <p className="text-caption text-muted">
                          {formatDateTime(g.at)}
                          {g.author && g.author !== 'system' ? ` · ${g.author}` : ''}
                        </p>
                      </li>
                    )
                  })}
                </ol>
              )}
              {C === 'messages' && (
                <div className="mx-auto flex max-w-3xl flex-col">
                  {$.filter((g) => !g.event).length > 1 && (
                    <div className="mb-4">
                      {I ? (
                        <AiResult
                          area="quote"
                          title="Thread summary"
                          deps={[$.length]}
                          generate={() => summarizeVersions($)}
                          emptyText="Not enough messages to summarise."
                          copyText={(g) =>
                            g.join(`
`)
                          }
                          render={(g) => (
                            <ul className="list-disc space-y-1 ps-5">
                              {g.map((L) => (
                                <li key={L}>{L}</li>
                              ))}
                            </ul>
                          )}
                        />
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={SparklesIcon}
                          onClick={() => U(true)}
                        >
                          {'Summarize thread'}
                        </Button>
                      )}
                    </div>
                  )}
                  {$.filter((g) => !g.event).length === 0 && (
                    <EmptyState
                      title="No messages yet"
                      body={`Ask ${demoRoles.name} about this quote. Messages and attachments stay with the quote.`}
                    />
                  )}
                  <ul className="space-y-4" aria-live="polite">
                    {$.map((g) =>
                      g.event ? (
                        <li key={g.id} className="text-center text-caption text-muted">
                          {'— '}
                          {g.text}
                          {' · '}
                          {formatDateTime(g.at)}
                          {' —'}
                        </li>
                      ) : (
                        <li
                          key={g.id}
                          className={`flex ${g.author === 'broker' ? 'justify-end' : ''}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-lg border p-3 ${g.author === 'broker' ? 'border-primary bg-primary-soft' : 'border-line bg-white'}`}
                          >
                            <p className="text-caption font-semibold">
                              {g.author === 'broker' ? broker.name : demoRoles.name}
                              <span className="ms-2 font-normal text-muted">
                                {formatDateTime(g.at)}
                              </span>
                            </p>
                            <p className="mt-1">{g.text}</p>
                            {g.attachment && (
                              <p className="mt-2 inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-caption">
                                <PaperclipIcon className="h-3 w-3" aria-hidden />
                                {g.attachment}
                              </p>
                            )}
                          </div>
                        </li>
                      ),
                    )}
                  </ul>
                  <form
                    className="mt-6 rounded-lg border border-line p-3"
                    onSubmit={(g) => {
                      g.preventDefault()
                      if (k.trim()) {
                        addMessage(h.id, { author: 'broker', text: k.trim(), attachment: _ })
                        E('')
                        R(null)
                        v('Message sent')
                      }
                    }}
                  >
                    <label htmlFor="composer" className="sr-only">
                      {'Message'}
                    </label>
                    <textarea
                      id="composer"
                      rows={3}
                      value={k}
                      onChange={(g) => E(g.target.value)}
                      placeholder={`Message ${demoRoles.name}…`}
                      className="w-full resize-none border-0 p-1 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-caption hover:bg-primary-soft focus-within:ring-2 focus-within:ring-primary">
                        <PaperclipIcon className="h-4 w-4" aria-hidden /> {_ ?? 'Attach file'}
                        <input
                          type="file"
                          className="sr-only"
                          onChange={(g) => R(g.target.files?.[0]?.name ?? null)}
                        />
                      </label>
                      <Button
                        type="submit"
                        size="sm"
                        icon={SendIcon}
                        className="ms-auto"
                        disabled={!k.trim()}
                      >
                        {'Send'}
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </>
      )}
      <Dialog
        open={y}
        onClose={() => p(false)}
        title="Proposal preview"
        size="lg"
        footer={
          <>
            <Button
              variant="secondary"
              icon={DownloadIcon}
              onClick={() => v('Proposal PDF generated (preview downloads are disabled)', 'info')}
            >
              {'Download PDF'}
            </Button>
            <Button
              icon={MailIcon}
              onClick={() => {
                p(false)
                N({
                  to: h.contact.email,
                  cc: broker.email,
                  subject: `Your SME group medical proposal · ${h.company}`,
                  body: `Dear ${h.contact.name},

Please find attached our proposal for SME group medical cover starting ${formatDate(h.startDate)}. The total annual premium is ${formatAed(j == null ? undefined : j.total)} including Basmah fee and VAT, valid until ${formatDate(h.validUntil)}.

Kind regards,
${broker.name}
${broker.agency}`,
                })
              }}
            >
              {'Send to client'}
            </Button>
          </>
        }
      >
        {j && (
          <AiSuggestion
            area="quote"
            className="mb-4"
            title="AI-drafted executive summary for page 1"
            acceptLabel="Add to proposal"
            auditText="Added AI executive summary to proposal"
            quoteId={h.id}
            why="Written from the quote’s plans, census size and pricing. Plain language for the client’s decision-maker."
            data={['Plans', 'Members', 'Premium', 'Policy dates']}
          >
            <p className="text-caption">{draftProposalSummary(h)}</p>
          </AiSuggestion>
        )}
        <div className="bg-wf-50 p-4">
          <ProposalPreview q={h} />
        </div>
      </Dialog>
      <Dialog
        open={!!x}
        onClose={() => N(null)}
        title="Send proposal to client"
        footer={
          <>
            <Button variant="secondary" onClick={() => N(null)}>
              {'Cancel'}
            </Button>
            <Button
              icon={SendIcon}
              onClick={() => {
                if (x?.to) {
                  if (h.status === 'quoted') {
                    updateQuote(h.id, { status: 'proposal_sent' })
                  }
                  addMessage(h.id, {
                    author: 'system',
                    event: true,
                    text: `Proposal sent to ${x.to}`,
                  })
                  v(`Proposal sent to ${x.to} (simulated)`)
                  N(null)
                }
              }}
            >
              {'Send proposal'}
            </Button>
          </>
        }
      >
        {x && (
          <div className="space-y-4">
            <TextInput
              label="To"
              required
              type="email"
              value={x.to}
              onChange={(g) => N({ ...x, to: g.target.value })}
              error={x.to ? '' : 'Enter the client’s email'}
            />
            <TextInput
              label="Cc"
              type="email"
              value={x.cc}
              onChange={(g) => N({ ...x, cc: g.target.value })}
            />
            <TextInput
              label="Subject"
              value={x.subject}
              onChange={(g) => N({ ...x, subject: g.target.value })}
            />
            <AiSuggestion
              area="quote"
              compact
              title="Use an AI-drafted client email"
              acceptLabel="Use draft"
              onEdit={() => N({ ...x, body: draftProposalEmail(h, broker) })}
              editLabel="Insert and edit"
              auditText="Used AI-drafted client email"
              quoteId={h.id}
              why="Summarises premium, plans and validity, and explains the MAF step that follows acceptance. You can edit it before sending."
              data={['Contact name', 'Plans', 'Premium', 'Validity']}
              onAccept={() => N({ ...x, body: draftProposalEmail(h, broker) })}
            />
            <TextArea
              label="Message"
              rows={8}
              value={x.body}
              onChange={(g) => N({ ...x, body: g.target.value })}
            />
            <p className="inline-flex items-center gap-1 rounded bg-wf-50 px-2 py-1 text-caption">
              <PaperclipIcon className="h-3 w-3" aria-hidden />
              {'Proposal '}
              {h.id}
              {' v'}
              {h.version}
              {'.pdf'}
            </p>
          </div>
        )}
      </Dialog>
      <ConfirmDialog
        open={A}
        onClose={() => S(false)}
        danger
        confirmLabel="Withdraw quote"
        title="Withdraw this quote?"
        body="The underwriter will be told the client no longer wants this quote. It moves to Lost and can’t be edited, but you can duplicate it later."
        onConfirm={() => {
          updateQuote(h.id, { status: 'lost' })
          addMessage(h.id, { author: 'system', event: true, text: 'Quote withdrawn by broker' })
          S(false)
          v('Quote withdrawn')
        }}
      />
    </div>
  )
}
