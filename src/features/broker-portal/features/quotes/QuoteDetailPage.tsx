import { demoRoles, quoteStatusOrder, quoteStepByStatus } from '../../data/demoQuotes'
import { benefitOptions, completedMafStatuses, formatTpa, getPlan } from '../../data/planCatalog'
import { addDays, formatAed, formatDate, formatDateTime, formatNumber } from '../../lib/formatters'
import {
  Alert,
  Badge,
  EmptyState,
  ErrorState,
  ImagePlaceholder,
  LoadingTable,
  QuoteStatusBadge,
} from '../../components/ui/Feedback'
import { Card, DetailItem, Disclosure } from '../../components/ui/PageLayout'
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
  FileTextIcon,
  MailIcon,
  PaperclipIcon,
  PencilIcon,
  SendIcon,
  SparklesIcon,
  Undo2Icon,
  UploadIcon,
} from '../../components/icons'
import { Illustration } from '../../components/ui/Illustration'
import { AiPill, AiResult, AiSuggestion } from '../../components/ai/AiFeedback'
import {
  draftProposalEmail,
  draftProposalSummary,
  summarizeQuote,
  summarizeVersions,
} from './model/aiSuggestions'
import { downloadText, encodeCsv } from '../../lib/downloads'
import { ContributionBreakdown, PricingBreakdown } from './wizard/PricingStep'
import { MemberFormsPanel } from '../member-forms/MemberFormsPanel'
import { ConfirmDialog, Dialog } from '../../components/ui/Overlay'
import { TextArea, TextInput } from '../../components/ui/Fields'
type BrokerName = { name: string }
type ProposalMessage = { to: string; cc: string; subject: string; body: string }
type ActivityEntry = {
  id: string
  text: string
  at: Date | null
  author: string | null
  ai?: boolean
  premium?: { old: number; new: number | null } | null
}

function buildQuoteTimeline(e: BrokerQuote, t: BrokerName) {
  var d
  const r = quoteStepByStatus[e.status as keyof typeof quoteStepByStatus] ?? 0
  const a = ['declined', 'lost', 'expired'].includes(e.status)
  const s = e.createdAt
  const i = e.maf ? e.maf.members.filter((u) => completedMafStatuses.includes(u.status)).length : 0
  const l = (u: number) =>
    u === 2 || u === 3 || u === 8
      ? demoRoles.name
      : u === 9
        ? 'Orient policy team'
        : u === 7
          ? 'Members'
          : t.name
  const c: Partial<Record<string, string>> = {
    draft: 'Quote created from census upload',
    submitted: 'Submitted with trade licence and census',
    under_review: 'Underwriter reviewing census and pricing',
    quoted: 'Approved at indicative terms',
    proposal_sent: `Proposal emailed to ${((d = e.contact) == null ? undefined : d.email) ?? 'client'}`,
    accepted: 'Client signed the proposal',
    maf_sent: e.maf
      ? `Sent to ${e.maf.members.filter((u) => u.sentOn).length}; ${i} of ${e.maf.members.length} submitted`
      : 'Send MAF to members',
    maf_completed: 'All forms submitted',
    final_review: 'Final review of MAFs and disclosures',
    bound: 'Approved and bound',
  }
  const o = (u: number) =>
    e.maf && u === 6 ? e.maf.sentAt : e.maf && u === 7 ? new Date() : addDays(s, u * 2)
  return quoteStatusOrder.map((u, m) => ({
    ...u,
    state:
      a && m === r
        ? 'branch'
        : m < r || (m === r && ['bound', 'issued', 'maf_completed'].includes(e.status) && m !== 7)
          ? 'done'
          : m === r
            ? 'current'
            : 'upcoming',
    date: m <= r ? o(m) : null,
    actor: m <= r ? l(m) : null,
    comment: m <= r ? c[u.id] : null,
  }))
}
function QuoteTimeline({ q, broker }: { q: BrokerQuote; broker: BrokerName }) {
  var s
  const r = buildQuoteTimeline(q, broker)
  const a = ['declined', 'lost', 'expired'].includes(q.status)
  return (
    <div className="wf-card p-4">
      <ol className="flex gap-0 overflow-x-auto pb-2" aria-label="Quote journey">
        {r.map((i, l) => (
          <li
            key={i.id}
            className="relative flex min-w-[128px] flex-1 flex-col items-start pe-4"
            aria-current={i.state === 'current' ? 'step' : undefined}
          >
            <div className="flex w-full items-center">
              <span
                className={`h-4 w-4 shrink-0 rounded-full border-2 ${i.state === 'done' || i.state === 'current' ? 'border-primary bg-primary' : i.state === 'branch' ? 'border-danger bg-danger' : 'border-control bg-white'}`}
              />
              {l < r.length - 1 && (
                <span
                  className={`h-0.5 flex-1 ${i.state === 'done' ? 'bg-primary' : 'bg-wf-200'}`}
                />
              )}
            </div>
            <p
              className={`mt-2 text-caption font-semibold ${i.state === 'upcoming' ? 'text-muted' : i.state === 'branch' ? 'text-danger' : ''}`}
            >
              {i.state === 'branch'
                ? `${i.label} → ${q.status === 'expired' ? 'Expired' : q.status === 'declined' ? 'Declined' : 'Lost'}`
                : i.label}
            </p>
            {i.date && (
              <p className="text-caption text-muted">
                {formatDate(i.date)}
                {' · '}
                {i.actor}
              </p>
            )}
            {i.comment && <p className="text-caption text-wf-700">{i.comment}</p>}
            <span className="sr-only">{i.state}</span>
          </li>
        ))}
      </ol>
      {a && (
        <p className="mt-2 text-caption text-danger">
          {'This quote left the journey at “'}
          {(s = r.find((i) => i.state === 'branch')) == null ? undefined : s.label}
          {'”. Duplicate it to quote again.'}
        </p>
      )}
    </div>
  )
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
export function QuoteDetailPage() {
  var T
  var D
  const { id } = useParams()
  const [t, r] = useSearchParams()
  const { getQuote, broker, duplicateQuote, updateQuote, messages, addMessage, audit } = useBroker()
  const { state, retry } = useDemoView(350)
  const v = useToast()
  const b = useNavigate()
  const h = getQuote(id)
  const C = t.get('tab') || 'overview'
  const [y, p] = React.useState(false)
  const [x, N] = React.useState<ProposalMessage | null>(null)
  const [A, S] = React.useState(false)
  const [k, E] = React.useState('')
  const [_, R] = React.useState<string | null>(null)
  const [Q, re] = React.useState('A')
  const [ie, te] = React.useState(h == null ? undefined : h.version)
  const $ = React.useMemo(() => (h ? (messages[h.id] ?? []) : []), [messages, h])
  const [I, U] = React.useState(false)
  if ((useAssistantContext({ page: 'quote', quoteId: id }, [id]), !h))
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
    t.set('tab', g)
    r(t, { replace: true })
  }
  const H = Array.from({ length: h.version }, (_, L) => h.version - L).map((g) => ({
    v: g,
    id: 90660 + h.seq * 10 + g,
    premium: j ? j.total * (1 - (h.version - g) * 0.035) : null,
    status: g === h.version ? h.status : 'Superseded',
    date: addDays(h.createdAt, g - 1),
  }))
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
    ...$.filter((g) => g.event),
    ...buildQuoteTimeline(h, broker)
      .filter((g) => g.date)
      .map((g) => ({ id: g.id, text: `${g.label}: ${g.comment}`, at: g.date, author: g.actor })),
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
    <>
      <Breadcrumb items={[{ label: 'Quotes', to: '/quotes' }, { label: h.company }]} />
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">{'Quote journey'}</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1>{h.company}</h1>
            <QuoteStatusBadge status={h.status} />
          </div>
          <p className="mt-1 text-caption text-muted">
            <span className="font-mono">
              {h.id}
              {' /'}
              {h.version}
            </span>
            {' · Policy start '}
            {formatDate(h.startDate)}
            {' · '}
            {j ? `${j.members} members` : 'No census'}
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
      </div>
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
          <QuoteTimeline q={h} broker={broker} />
          <div className="mt-6 wf-card">
            <div className="px-4 pt-2">
              <Tabs
                label="Quote sections"
                value={C}
                onChange={B}
                tabs={[
                  { id: 'overview', label: 'Overview' },
                  { id: 'company', label: 'Company' },
                  { id: 'census', label: 'Census', count: h.census.length },
                  { id: 'pricing', label: 'Plans & pricing' },
                  { id: 'maf', label: 'MAF', count: h.maf ? h.maf.members.length : undefined },
                  { id: 'documents', label: 'Documents', count: K.length },
                  { id: 'activity', label: 'Activity' },
                  { id: 'messages', label: 'Messages', count: $.filter((g) => !g.event).length },
                ]}
              />
            </div>
            <div className="p-6" role="tabpanel" aria-labelledby={`tab-${C}`}>
              {C === 'overview' && (
                <div className="grid gap-6 lg:grid-cols-3">
                  <div className="space-y-6 lg:col-span-2">
                    {h.status === 'accepted' && !h.maf && (
                      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-primary/30 bg-primary-soft p-5">
                        <Illustration name="envelope" className="h-16 w-20 shrink-0" />
                        <div className="flex-1">
                          <p className="font-semibold">
                            {
                              'Client accepted this quote. Next step: send Member Application Forms (MAF)'
                            }
                          </p>
                          <p className="text-caption text-wf-700">
                            {
                              'Each employee completes one form for themselves and their dependants. Underwriting needs them before binding.'
                            }
                          </p>
                        </div>
                        <Button icon={SendIcon} onClick={() => b(`/quotes/${h.id}/maf/send`)}>
                          {'Send MAF'}
                        </Button>
                      </div>
                    )}
                    <AiResult
                      area="quote"
                      title="Quote summary"
                      deps={[h.status, h.updatedAt]}
                      generate={() => summarizeQuote(h)}
                      copyText={(g) => `Stage: ${g.stage}
What happened: ${g.happened}
Next: ${g.next}
Blockers: ${g.blockers.join(', ') || 'None'}`}
                      render={(g) => (
                        <dl className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <dt className="text-caption text-muted">{'Current stage'}</dt>
                            <dd className="font-medium">{g.stage}</dd>
                          </div>
                          <div>
                            <dt className="text-caption text-muted">{'Blockers'}</dt>
                            <dd>{g.blockers.length ? g.blockers.join(' · ') : 'None'}</dd>
                          </div>
                          <div>
                            <dt className="text-caption text-muted">{'What happened'}</dt>
                            <dd>{g.happened}</dd>
                          </div>
                          <div>
                            <dt className="text-caption text-muted">{'What’s next'}</dt>
                            <dd>{g.next}</dd>
                          </div>
                        </dl>
                      )}
                    />
                    {h.status === 'under_review' && j && j.mafCount > 0 && (
                      <Alert
                        type="warning"
                        title="Action needed"
                        action={
                          <Button size="sm" variant="secondary" onClick={() => B('documents')}>
                            {'Upload MAFs'}
                          </Button>
                        }
                      >
                        {j.mafCount}
                        {' member'}
                        {j.mafCount > 1 ? 's need' : ' needs'}
                        {' a Medical Application Form before underwriting can finish.'}
                      </Alert>
                    )}
                    {['quoted'].includes(h.status) && (
                      <Alert
                        type="success"
                        title="Ready to send"
                        action={
                          <Button size="sm" onClick={() => p(true)}>
                            {'Preview proposal'}
                          </Button>
                        }
                      >
                        {'Underwriting approved this quote. Send the proposal to the client.'}
                      </Alert>
                    )}
                    <dl className="grid gap-4 sm:grid-cols-3">
                      <DetailItem
                        label="TPA"
                        value={formatTpa(
                          (D = getPlan((T = h.categories[0]) == null ? undefined : T.planId)) ==
                            null
                            ? undefined
                            : D.tpa,
                        )}
                      />
                      <DetailItem label="Industry" value={h.industry} />
                      <DetailItem label="Categories" value={h.categoryCount} />
                      <DetailItem
                        label="Policy period"
                        value={`${formatDate(h.startDate)} – ${formatDate(h.endDate)}`}
                      />
                      <DetailItem label="Members" value={j ? formatNumber(j.members) : '—'} />
                      <DetailItem label="MAF required" value={j ? j.mafCount : '—'} />
                      <DetailItem
                        label="Commission"
                        value={`${h.commissionPct}% HSB · ${Number(h.commissionPct) / 2}% LSB`}
                      />
                      <DetailItem label="Sales agent" value={h.salesAgent || '—'} />
                      <DetailItem
                        label="Previously insured"
                        value={h.previouslyInsured ? h.previousInsurer : 'No'}
                      />
                    </dl>
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className="wf-th">{'Category'}</th>
                          <th className="wf-th">{'Emirate'}</th>
                          <th className="wf-th">{'Plan'}</th>
                          <th className="wf-th text-end">{'Members'}</th>
                          <th className="wf-th text-end">{'Premium'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {h.categories.map((g) => {
                          const L =
                            j == null ? undefined : j.categories.find((J) => J.letter === g.letter)
                          return (
                            <tr key={g.letter}>
                              <td className="wf-td">{g.letter}</td>
                              <td className="wf-td">{g.emirate}</td>
                              <td className="wf-td">
                                {getPlan(g.planId)
                                  ? `${formatTpa(getPlan(g.planId)?.tpa)} · ${getPlan(g.planId)?.name}`
                                  : '—'}
                              </td>
                              <td className="wf-td num">
                                {(L == null ? undefined : L.members) ?? '—'}
                              </td>
                              <td className="wf-td num">
                                {L ? formatAed(L.premium, { dp: 0 }) : '—'}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                  <aside className="rounded border border-line bg-wf-50 p-4">
                    <p className="text-caption text-muted">{'Total annual premium'}</p>
                    <p className="text-h1">{j ? formatAed(j.total, { dp: 0 }) : '—'}</p>
                    {j && (
                      <dl className="mt-3 space-y-1 text-caption">
                        <div className="flex justify-between">
                          <dt>{'Premium'}</dt>
                          <dd>{formatAed(j.premium)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>{'Basmah fee'}</dt>
                          <dd>{formatAed(j.icpFee)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>{'VAT 5%'}</dt>
                          <dd>{formatAed(j.vat)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt>{'Monthly equivalent'}</dt>
                          <dd>{formatAed(j.monthly)}</dd>
                        </div>
                      </dl>
                    )}
                    <p className="mt-4 text-caption text-muted">
                      {'Underwriter: '}
                      {demoRoles.name}
                    </p>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="mt-2"
                      icon={MailIcon}
                      onClick={() => B('messages')}
                    >
                      {'Message underwriter'}
                    </Button>
                  </aside>
                </div>
              )}
              {C === 'company' && (
                <dl className="grid gap-4 sm:grid-cols-3">
                  <DetailItem label="Company name" value={h.company} />
                  <DetailItem label="Trade licence" value={h.tradeLicence} />
                  <DetailItem label="Industry" value={h.industry} />
                  <DetailItem
                    label="Address"
                    value={
                      typeof h.address === 'string'
                        ? h.address
                        : [h.address.line, h.address.area, h.address.emirate]
                            .filter(Boolean)
                            .join(', ')
                    }
                  />
                  <DetailItem
                    label="Contact"
                    value={`${h.contact.name} (${h.contact.title || '—'})`}
                  />
                  <DetailItem label="Email" value={h.contact.email} />
                  <DetailItem label="Mobile" value={h.contact.phone} />
                  <DetailItem label="Broker" value={`${broker.agency} · ${broker.name}`} />
                  <DetailItem label="Created" value={formatDate(h.createdAt)} />
                </dl>
              )}
              {C === 'census' &&
                (h.census.length === 0 ? (
                  <EmptyState
                    title="No census uploaded"
                    body="Continue the quote to upload a census."
                    action={
                      <Button onClick={() => b(`/quotes/${h.id}/edit`)}>{'Continue quote'}</Button>
                    }
                  />
                ) : (
                  <>
                    <div className="mb-3 flex justify-end">
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={DownloadIcon}
                        onClick={() => {
                          downloadText(
                            'census.csv',
                            encodeCsv([
                              [
                                'Employee No',
                                'Name',
                                'Relation',
                                'DOB',
                                'Gender',
                                'Marital',
                                'Nationality',
                                'Visa emirate',
                                'Category',
                                'Member type',
                              ],
                              ...h.census.map((g) => [
                                g.employeeNo,
                                g.name,
                                g.relation,
                                g.dob,
                                g.gender,
                                g.marital,
                                g.nationality,
                                g.visaEmirate,
                                g.category,
                                g.memberType,
                              ]),
                            ]),
                          )
                          v('Census exported', 'info')
                        }}
                      >
                        {'Export'}
                      </Button>
                    </div>
                    <div className="max-h-[480px] overflow-auto">
                      <table className="w-full min-w-[960px]">
                        <thead className="sticky top-0">
                          <tr>
                            {[
                              '#',
                              'Employee No',
                              'Name',
                              'Relation',
                              'DOB',
                              'Age',
                              'Gender',
                              'Marital',
                              'Category',
                              'Type',
                              'Premium',
                              'MAF',
                            ].map((g) => (
                              <th
                                key={g}
                                className={`wf-th ${['Age', 'Premium'].includes(g) ? 'text-end' : ''}`}
                              >
                                {g}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {((j == null ? undefined : j.memberRows) ?? []).map((g, L) => (
                            <tr key={g.id}>
                              <td className="wf-td text-muted">{L + 1}</td>
                              <td className="wf-td">{g.employeeNo}</td>
                              <td className="wf-td">{g.name}</td>
                              <td className="wf-td">{g.relation}</td>
                              <td className="wf-td">{g.dob}</td>
                              <td className="wf-td num">{g.age}</td>
                              <td className="wf-td">{g.gender}</td>
                              <td className="wf-td">{g.marital}</td>
                              <td className="wf-td">{g.category}</td>
                              <td className="wf-td">{g.memberType}</td>
                              <td className="wf-td num">{formatAed(g.premium, { dp: 0 })}</td>
                              <td className="wf-td">
                                {g.maf ? <Badge tone="info">{'Required'}</Badge> : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ))}
              {C === 'pricing' &&
                (j ? (
                  <div className="space-y-6">
                    <Tabs
                      label="Category"
                      value={Q}
                      onChange={re}
                      tabs={h.categories.map((g) => {
                        var L
                        return {
                          id: g.letter,
                          label: `Category ${g.letter} · ${((L = getPlan(g.planId)) == null ? undefined : L.name) ?? '—'}`,
                        }
                      })}
                    />
                    {(() => {
                      const g = h.categories.find((J) => J.letter === Q) ?? h.categories[0]
                      const L = getPlan(g.planId)
                      return (
                        <div className="grid gap-6 lg:grid-cols-2">
                          <Card title="Benefits" bodyClass="p-0">
                            <table className="w-full text-caption">
                              <tbody>
                                {L &&
                                  [
                                    ['Network', L.network],
                                    ['Annual limit', formatAed(L.aal, { dp: 0 })],
                                    ['Scope', L.scope],
                                    ['Room', L.room],
                                  ].map(([J, he]) => (
                                    <tr key={J}>
                                      <td className="wf-td text-muted">{J}</td>
                                      <td className="wf-td">{he}</td>
                                    </tr>
                                  ))}
                                {benefitOptions.map((J) => (
                                  <tr key={J.id}>
                                    <td className="wf-td text-muted">{J.name}</td>
                                    <td className="wf-td">{g.benefits[J.id]}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </Card>
                          <Card title="Pricing by member group" bodyClass="p-0">
                            <ContributionBreakdown pricing={j} draft={h} letter={g.letter} />
                          </Card>
                        </div>
                      )
                    })()}
                    <Disclosure title="Premium rate table by age band">
                      <PricingBreakdown pricing={j} />
                    </Disclosure>
                  </div>
                ) : (
                  <EmptyState
                    title="Not priced yet"
                    body="Choose plans and benefits to price this quote."
                  />
                ))}
              {C === 'maf' && <MemberFormsPanel q={h} />}
              {C === 'documents' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded bg-primary px-4 font-medium text-white focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2">
                      <UploadIcon className="h-4 w-4" aria-hidden />
                      {' Upload document'}
                      <input
                        type="file"
                        multiple
                        className="sr-only"
                        onChange={(g) => {
                          updateQuote(h.id, {
                            attachments: [
                              ...h.attachments,
                              ...Array.from(g.target.files ?? []).map((L) => ({
                                name: L.name,
                                size: `${Math.max(1, Math.round(L.size / 1024))} KB`,
                                type: 'MAF',
                              })),
                            ],
                          })
                          v('Document uploaded')
                        }}
                      />
                    </label>
                    <Button
                      variant="secondary"
                      icon={DownloadIcon}
                      onClick={() =>
                        v('Blank MAF form downloaded (preview downloads are disabled)', 'info')
                      }
                    >
                      {'Blank MAF form'}
                    </Button>
                  </div>
                  {K.length === 0 ? (
                    <EmptyState
                      title="No documents yet"
                      body="Quote PDFs appear here once the quote is priced. Upload MAFs and supporting documents here."
                    />
                  ) : (
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className="wf-th">{'Document'}</th>
                          <th className="wf-th">{'Type'}</th>
                          <th className="wf-th">{'Added by'}</th>
                          <th className="wf-th">{'Date'}</th>
                          <th className="wf-th">
                            <span className="sr-only">{'Actions'}</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {K.map((g) => (
                          <tr key={g.name}>
                            <td className="wf-td">
                              <FileTextIcon
                                className="me-2 inline h-4 w-4 text-muted"
                                aria-hidden
                              />
                              {g.name}
                            </td>
                            <td className="wf-td">{g.type}</td>
                            <td className="wf-td">{g.by}</td>
                            <td className="wf-td">{formatDate(g.at)}</td>
                            <td className="wf-td text-end">
                              <Button
                                size="sm"
                                variant="ghost"
                                icon={DownloadIcon}
                                onClick={() =>
                                  v(`${g.name} (preview downloads are disabled)`, 'info')
                                }
                              >
                                {'Download'}
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
              {C === 'overview' && (
                <div className="mt-8 space-y-4 border-t border-line-subtle pt-6">
                  <h3>{'Version history'}</h3>
                  <p className="text-caption text-muted">
                    {
                      'Every edit saves a new version. Older versions stay available. Choose the version to submit.'
                    }
                  </p>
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
                      {H.map((g) => (
                        <tr key={g.v} className={ie === g.v ? 'bg-primary-soft' : ''}>
                          <td className="wf-td">
                            <input
                              type="radio"
                              name="ver"
                              aria-label={`Make version ${g.v} active`}
                              checked={ie === g.v}
                              onChange={() => te(g.v)}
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
                              onClick={() =>
                                v('Version PDF (preview downloads are disabled)', 'info')
                              }
                            >
                              {'PDF'}
                            </button>
                            {' · '}
                            <button
                              type="button"
                              className="text-caption text-primary hover:underline"
                              onClick={() =>
                                v('Version census (preview downloads are disabled)', 'info')
                              }
                            >
                              {'Census'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="flex justify-end">
                    <Button
                      disabled={ie === h.version && h.status !== 'in_progress'}
                      onClick={() => {
                        v(`Version ${ie} submitted to underwriting`)
                        updateQuote(h.id, { status: 'submitted' })
                      }}
                    >
                      {'Submit version '}
                      {ie}
                    </Button>
                  </div>
                </div>
              )}
              {C === 'activity' && (
                <ol className="space-y-4 border-s border-line ps-6">
                  {de.map((g) => {
                    return (
                      <li key={`${g.id}${g.at}`} className="relative">
                        <span className="absolute -start-[29px] top-1 h-3 w-3 rounded-full border-2 border-primary bg-white" />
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
    </>
  )
}
