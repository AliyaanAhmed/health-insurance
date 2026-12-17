import {
  completedMafStatuses,
  defaultMafSections,
  mafFields,
  mafGroups,
  mafStatuses,
} from '../../data/planCatalog'
import { Alert, Badge, EmptyState } from '../../components/ui/Feedback'
import {
  BanIcon,
  BellIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  FileTextIcon,
  LockIcon,
  PenLineIcon,
  RotateCwIcon,
  SendIcon,
  ShieldCheckIcon,
  UploadIcon,
} from '../../components/icons'
import { useBroker } from '../../state/BrokerProvider'
import type { BrokerQuote, MafLogInput, MafMember, MafRecord } from '../../state/BrokerProvider'
import { useToast } from '../../components/ui/ToastProvider'
import * as React from 'react'
import {
  draftReminder,
  findMafMismatches,
  summarizeDisclosures,
  summarizeMafProgress,
} from '../quotes/model/aiSuggestions'
import { daysBetween, formatDate, formatDateTime, today } from '../../lib/formatters'
import { ConfirmDialog, Dialog, DropdownMenu } from '../../components/ui/Overlay'
import { Button } from '../../components/ui/Button'
import { SearchInput, SegmentedControl, SelectField, TextArea } from '../../components/ui/Fields'
import {
  AiBadge,
  AiInsight,
  AiResult,
  AiSuggestion,
  aiDisclaimer,
} from '../../components/ai/AiFeedback'
import { defaultEmailBody } from './SendFormsPage'
import { useNavigate } from 'react-router-dom'
import { downloadText, encodeCsv } from '../../lib/downloads'
import { Card } from '../../components/ui/PageLayout'
type ReminderChannel = 'Email' | 'SMS'
type Reminder = { targets: MafMember[]; channel: ReminderChannel }
type QuoteWithMaf = BrokerQuote & { maf: MafRecord }

function mafStatus(status: string) {
  return mafStatuses[status as keyof typeof mafStatuses]
}

function MafStatusBadge({ status }: { status: string }) {
  const entry = mafStatus(status)
  return <Badge tone={entry?.tone}>{entry?.label ?? status}</Badge>
}
const HiddenMedicalDetails = ({ text = 'Medical details are hidden for your role' }) => (
  <span className="inline-flex items-center gap-1 text-caption text-muted">
    <LockIcon className="h-3 w-3" aria-hidden />
    {text}
  </span>
)
function ReminderDialog({
  open,
  onClose,
  q,
  targets,
  defaultChannel = 'Email',
}: {
  open: boolean
  onClose: () => void
  q: QuoteWithMaf
  targets: readonly MafMember[]
  defaultChannel?: ReminderChannel
}) {
  const { updateMaf, logAudit } = useBroker()
  const c = useToast()
  const [o, d] = React.useState(defaultChannel)
  const u = targets[0]
  const [m, f] = React.useState('')
  if (
    (React.useEffect(() => {
      if (open) {
        d(defaultChannel)
        f(u ? draftReminder(u, q.company, q.maf.dueDate, defaultChannel) : '')
      }
    }, [open, defaultChannel]),
    !open)
  )
    return null
  const v = {
    name: (u == null ? undefined : u.name) ?? '',
    company: q.company,
    due: formatDate(q.maf.dueDate),
    link: 'https://maf.orient.ae/f/7Hk2pQ',
    sender: q.maf.sender,
  }
  const b = () => {
    const h = new Set(targets.map((C) => C.id))
    updateMaf(
      q.id,
      (C) => ({
        ...C,
        members: C.members.map((y) =>
          h.has(y.id)
            ? { ...y, lastActivity: new Date(), channel: o === 'SMS' ? 'SMS' : y.channel }
            : y,
        ),
      }),
      {
        action: `Reminder sent by ${o.toLowerCase()} to ${targets.length} member${targets.length > 1 ? 's' : ''}`,
        kind: 'reminder',
      },
    )
    logAudit({
      action: `Sent ${o} reminder to ${targets.length} members${m !== draftReminder(u, q.company, q.maf.dueDate, o) ? ' (edited AI draft)' : ' (AI draft, reviewed by broker)'}`,
      quoteId: q.id,
      ai: true,
    })
    c(`Reminder sent to ${targets.length} member${targets.length > 1 ? 's' : ''}`)
    onClose()
  }
  return (
    <Dialog
      open
      onClose={onClose}
      title={`Send reminder to ${targets.length} member${targets.length > 1 ? 's' : ''}`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {'Cancel'}
          </Button>
          <Button icon={SendIcon} disabled={!m.includes('{Link}')} onClick={b}>
            {'Send reminder'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-caption text-muted">
          {targets
            .slice(0, 6)
            .map((h) => h.name)
            .join(', ')}
          {targets.length > 6 ? ` and ${targets.length - 6} more` : ''}
        </p>
        <div>
          <span className="wf-label">{'Channel'}</span>
          <SegmentedControl
            label="Reminder channel"
            value={o}
            onChange={(h) => {
              d(h)
              f(draftReminder(u, q.company, q.maf.dueDate, h))
            }}
            options={['Email', 'SMS']}
          />
        </div>
        <div className="ai-shell p-3">
          <p className="mb-2 flex items-center gap-2 text-caption">
            <AiBadge />
            {' Personalised per member (name and progress). Edit before sending.'}
          </p>
          <TextArea
            label="Message"
            rows={o === 'SMS' ? 3 : 9}
            value={m}
            onChange={(h) => f(h.target.value)}
            error={m.includes('{Link}') ? '' : 'Keep the {Link} placeholder'}
          />
          <p className="mt-2 text-caption text-muted">{aiDisclaimer}</p>
        </div>
        <div>
          <p className="wf-label">
            {'Preview for '}
            {u == null ? undefined : u.name}
          </p>
          <p className="whitespace-pre-line rounded border border-line p-3 text-caption">
            {defaultEmailBody(m, v)}
          </p>
        </div>
      </div>
    </Dialog>
  )
}
function MemberDrawer({
  q,
  member,
  onClose,
  onReminder,
}: {
  q: BrokerQuote
  member: MafMember
  onClose: () => void
  onReminder: (targets: MafMember[]) => void
}) {
  var C
  const { updateMaf, logAudit, canSeeMedical, role } = useBroker()
  const o = useToast()
  const [d, u] = React.useState<string | null>(null)
  React.useEffect(() => {
    logAudit({ action: `Viewed MAF of ${member.name}`, quoteId: q.id, role })
  }, [member.id])
  React.useEffect(() => {
    const y = (p: KeyboardEvent) => p.key === 'Escape' && onClose()
    document.addEventListener('keydown', y)
    return () => document.removeEventListener('keydown', y)
  }, [onClose])
  const m = completedMafStatuses.includes(member.status)
  const f = q.census.filter((y) => y.employeeNo === member.id && y.relation !== 'Employee')
  const v = new Set(member.disclosures.map((y) => y.question))
  const b = (y: Partial<MafMember>, p?: MafLogInput) => {
    updateMaf(
      q.id,
      (x) => ({ ...x, members: x.members.map((N) => (N.id === member.id ? { ...N, ...y } : N)) }),
      p,
    )
  }
  const h = summarizeDisclosures([member])
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30" onClick={onClose} aria-hidden />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`MAF for ${member.name}`}
        className="fixed bottom-0 end-0 top-0 z-50 flex w-full max-w-xl flex-col bg-white shadow-xl"
      >
        <header className="flex items-start gap-3 border-b border-line px-6 py-4">
          <div className="flex-1">
            <h2 className="text-h3">{member.name}</h2>
            <p className="text-caption text-muted">
              {member.id}
              {' · '}
              {member.tier}
              {' · Category '}
              {member.category}
            </p>
          </div>
          <MafStatusBadge status={member.status} />
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded p-1 hover:bg-primary-soft"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </header>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-4">
          {member.correction && (
            <Alert type="warning" title="Correction requested">
              {member.correction}
            </Alert>
          )}
          {!m && (
            <Alert type="info" title="Not submitted yet">
              {member.status === 'in_progress'
                ? `${member.progress}% complete. Last activity ${formatDateTime(member.lastActivity)}.`
                : member.status === 'bounced'
                  ? 'The email bounced. Fix the address and resend.'
                  : 'The member hasn’t completed the form.'}
            </Alert>
          )}
          {m && member.mismatch.length > 0 && (
            <AiSuggestion
              area="maf"
              title="Doesn’t match the census"
              acceptLabel="Request correction"
              quoteId={q.id}
              auditText={`Requested correction from ${member.name} (data mismatch)`}
              why="The submitted form was compared field by field with the census used for pricing."
              data={['Census row', 'Submitted MAF']}
              onAccept={() =>
                b(
                  {
                    status: 'in_progress',
                    progress: 90,
                    correction: `Please check: ${member.mismatch.map((y) => y.field.toLowerCase()).join(', ')} doesn’t match your employer’s records.`,
                  },
                  { action: `Correction requested from ${member.name}`, kind: 'correction' },
                )
              }
            >
              <ul className="list-disc ps-5 text-caption">
                {member.mismatch.map((y) => (
                  <li key={y.field}>
                    {y.field}
                    {': census '}
                    <strong>{y.census}</strong>
                    {', form '}
                    <strong>{y.maf}</strong>
                  </li>
                ))}
              </ul>
            </AiSuggestion>
          )}
          <section>
            <h3 className="mb-2">{'Personal details'}</h3>
            <dl className="grid grid-cols-2 gap-3 text-body">
              {[
                [
                  'Date of birth',
                  ((C = member.mismatch.find((y) => y.field === 'Date of birth')) == null
                    ? undefined
                    : C.maf) ?? member.dob,
                ],
                ['Gender', member.gender],
                ['Nationality', member.nationality],
                ['Email', member.email || '—'],
                ['Mobile', member.mobile || '—'],
                ['Member type', member.memberType],
              ].map(([y, p]) => (
                <div key={y}>
                  <dt className="text-caption text-muted">{y}</dt>
                  <dd>{p}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h3 className="mb-2">
              {'Dependants ('}
              {f.length}
              {')'}
            </h3>
            {f.length ? (
              <ul className="divide-y divide-line-subtle rounded border border-line">
                {f.map((y) => (
                  <li key={y.id} className="flex justify-between px-3 py-2 text-body">
                    <span>{y.name}</span>
                    <span className="text-muted">
                      {y.relation}
                      {' · '}
                      {y.dob}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">{'None'}</p>
            )}
          </section>
          <section>
            <h3 className="mb-2">{'Medical questionnaire'}</h3>
            {m ? (
              canSeeMedical ? (
                <ul className="space-y-2">
                  {defaultMafSections.map((y) => {
                    const p = member.disclosures.filter((x) => x.question === y.id)
                    return (
                      <li
                        key={y.id}
                        id={`ans-${member.id}-${y.id}`}
                        className={`rounded border p-3 ${v.has(y.id) ? 'border-primary bg-wf-50' : 'border-line'}`}
                      >
                        <div className="flex justify-between gap-2">
                          <span className="text-body">{y.text}</span>
                          <strong className={v.has(y.id) ? '' : 'text-muted'}>
                            {v.has(y.id) ? 'Yes' : 'No'}
                          </strong>
                        </div>
                        {p.map((x) => (
                          <p key={x.condition} className="mt-1 text-caption">
                            {x.who === 'self' ? 'Employee' : 'Spouse'}
                            {': '}
                            {x.condition}
                            {', since '}
                            {x.since}
                            {'. '}
                            {x.treatment}
                            {'. '}
                            {x.status}
                            {'.'}
                          </p>
                        ))}
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <HiddenMedicalDetails />
              )
            ) : (
              <p className="text-muted">{'Not answered yet.'}</p>
            )}
          </section>
          {m && canSeeMedical && member.disclosures.length > 0 && (
            <AiResult
              area="maf"
              title="Disclosure summary (for review)"
              deps={[member.id]}
              generate={() => h}
              copyText={(y) =>
                y.rows.map(
                  (p) => `${p.who}: ${p.condition} (since ${p.since}); ${p.treatment}; ${p.status}`,
                ).join(`
`)
              }
              render={(y) => (
                <div>
                  <p className="mb-2 text-caption font-medium">
                    {'Summary for underwriting review. Not an underwriting decision.'}
                  </p>
                  <table className="w-full text-caption">
                    <thead>
                      <tr>
                        {['Person', 'Condition', 'Since', 'Treatment', 'Status', 'Source'].map(
                          (p) => (
                            <th key={p} className="wf-th">
                              {p}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {y.rows.map((p) => {
                        var x
                        return (
                          <tr key={p.condition}>
                            <td className="wf-td">{p.who}</td>
                            <td className="wf-td">{p.condition}</td>
                            <td className="wf-td">{p.since}</td>
                            <td className="wf-td">{p.treatment}</td>
                            <td className="wf-td">{p.status}</td>
                            <td className="wf-td">
                              <a
                                href={`#ans-${member.id}-${(x = member.disclosures.find((N) => N.condition === p.condition)) == null ? undefined : x.question}`}
                                onClick={(N) => {
                                  var A
                                  var S
                                  N.preventDefault()
                                  if (
                                    !(
                                      (S = document.getElementById(
                                        `ans-${member.id}-${(A = member.disclosures.find((k) => k.condition === p.condition)) == null ? undefined : A.question}`,
                                      )) == null
                                    )
                                  ) {
                                    S.scrollIntoView({ behavior: 'smooth' })
                                  }
                                }}
                                className="text-primary hover:underline"
                              >
                                {'Answer'}
                              </a>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            />
          )}
          <section>
            <h3 className="mb-2">{'Prior coverage'}</h3>
            {member.prior ? (
              <p>
                {member.prior.insured
                  ? `Insured with ${member.prior.insurer} until ${member.prior.end}`
                  : 'Not currently insured'}
              </p>
            ) : (
              <p className="text-muted">{'Not answered yet.'}</p>
            )}
          </section>
          <section>
            <h3 className="mb-2">{'Declaration & signature'}</h3>
            {member.signature ? (
              <div className="rounded border border-line p-3">
                <p className="font-[cursive] text-h2 italic">{member.signature.name}</p>
                <p className="mt-1 text-caption text-muted">
                  {'Signed '}
                  {formatDateTime(member.signature.at)}
                  {' · IP '}
                  {member.signature.ip}
                  {member.paper ? ' · Paper form uploaded by broker' : ''}
                  {member.onBehalf ? ' · Filled by broker on behalf of member' : ''}
                </p>
              </div>
            ) : (
              <p className="text-muted">{'Not signed.'}</p>
            )}
          </section>
          <section>
            <h3 className="mb-2">{'Attached documents'}</h3>
            {member.documents.length ? (
              <ul className="space-y-1">
                {member.documents.map((y) => (
                  <li key={y.name} className="flex items-center gap-2">
                    <FileTextIcon className="h-4 w-4 text-muted" aria-hidden />
                    {canSeeMedical ? y.name : 'Medical document'}
                    <span className="text-caption text-muted">{y.size}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">{'None'}</p>
            )}
          </section>
          {d != null && (
            <div className="rounded border border-line p-3">
              <TextArea
                label="What should the member correct?"
                value={d}
                onChange={(y) => u(y.target.value)}
                placeholder="e.g. Please check your spouse’s date of birth."
              />
              <div className="mt-2 flex gap-2">
                <Button
                  size="sm"
                  disabled={!d.trim()}
                  onClick={() => {
                    b(
                      { status: 'in_progress', progress: 90, correction: d, reviewed: false },
                      {
                        action: `Correction requested from ${member.name}: “${d}”`,
                        kind: 'correction',
                      },
                    )
                    logAudit({
                      action: `Requested correction from ${member.name}`,
                      quoteId: q.id,
                    })
                    o('Form sent back to the member')
                    u(null)
                  }}
                >
                  {'Send back to member'}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => u(null)}>
                  {'Cancel'}
                </Button>
              </div>
            </div>
          )}
        </div>
        <footer className="flex flex-wrap gap-2 border-t border-line px-6 py-3">
          {m ? (
            <>
              <Button variant="secondary" icon={PenLineIcon} onClick={() => u('')}>
                {'Request correction'}
              </Button>
              <Button
                variant="secondary"
                icon={DownloadIcon}
                onClick={() => o('MAF PDF (preview downloads are disabled)', 'info')}
              >
                {'Download PDF'}
              </Button>
              <Button
                icon={ShieldCheckIcon}
                disabled={member.reviewed}
                className="ms-auto"
                onClick={() => {
                  b(
                    { reviewed: true, status: 'submitted' },
                    { action: `${member.name}’s MAF marked reviewed`, kind: 'review' },
                  )
                  logAudit({ action: `Marked ${member.name}’s MAF reviewed`, quoteId: q.id })
                  o('Marked reviewed')
                }}
              >
                {member.reviewed ? 'Reviewed' : 'Mark reviewed'}
              </Button>
            </>
          ) : (
            <Button
              icon={BellIcon}
              onClick={() => onReminder([member])}
              disabled={member.status === 'not_sent'}
            >
              {'Send reminder'}
            </Button>
          )}
        </footer>
      </aside>
    </>
  )
}
export function MemberFormsPanel({ q }: { q: BrokerQuote }) {
  var de
  var T
  const { updateMaf, logAudit, canSeeMedical, updateQuote } = useBroker()
  const i = useToast()
  const l = useNavigate()
  const [c, o] = React.useState('all')
  const [d, u] = React.useState('')
  const [m, f] = React.useState<string | null>(null)
  const [v, b] = React.useState<Reminder | null>(null)
  const [h, C] = React.useState<MafMember | null>(null)
  const [y, p] = React.useState<MafMember | null>(null)
  const [x, N] = React.useState(false)
  const A = q.maf
  const S = (A == null ? undefined : A.members) ?? []
  const k = React.useMemo(() => {
    const D: Record<string, number> = {}
    S.forEach((q) => {
      D[q.status] = (D[q.status] ?? 0) + 1
    })
    return D
  }, [S])
  if (!A)
    return q.status === 'accepted' ? (
      <EmptyState
        title="MAF not sent yet"
        body="The client accepted this quote. Send each employee a Member Application Form to collect personal and medical details."
        action={
          <Button icon={SendIcon} onClick={() => l(`/quotes/${q.id}/maf/send`)}>
            {'Send MAF'}
          </Button>
        }
      />
    ) : (
      <EmptyState
        title="No MAF for this quote"
        body="Member Application Forms are sent after the client accepts the quote."
      />
    )
  const E = S.length
  const _ = S.filter((D) => completedMafStatuses.includes(D.status)).length
  const R = Math.round((_ / E) * 100)
  const Q = daysBetween(today(), A.dueDate)
  const re = S.filter((D) => D.status === 'needs_review' && !D.reviewed).length
  const ie = R >= A.minCompletion && re === 0
  const te = A.submittedToUw
    ? 'Already submitted to underwriting'
    : R < A.minCompletion
      ? `Needs ${A.minCompletion}% completion (now ${R}%, ${Math.ceil((A.minCompletion / 100) * E) - _} more forms)`
      : re
        ? `${re} flagged forms still need review`
        : ''
  const $ = S.filter(
    (D) =>
      (c === 'all' || D.status === c) && (!d || D.name.toLowerCase().includes(d.toLowerCase())),
  )
  const I = S.filter((D) => mafFields.includes(D.status))
  const U = S.filter((D) => D.status === 'bounced')
  const j = (memberId: string, patch: Partial<MafMember>, entry?: MafLogInput) =>
    updateMaf(
      q.id,
      (L) => ({
        ...L,
        members: L.members.map((J) => (J.id === memberId ? { ...J, ...patch } : J)),
      }),
      entry,
    )
  const z = async (D: MafMember) => {
    try {
      await navigator.clipboard.writeText(`https://maf.orient.ae/f/${q.seq}-${D.id}`)
      i('Form link copied')
    } catch {
      i(`Link: maf.orient.ae/f/${q.seq}-${D.id}`, 'info')
    }
    logAudit({ action: `Copied MAF link for ${D.name}`, quoteId: q.id })
  }
  const B = (D: MafMember) => [
    { label: 'View', icon: EyeIcon, onClick: () => f(D.id) },
    {
      label: 'Resend',
      icon: RotateCwIcon,
      disabled: completedMafStatuses.includes(D.status) || (!D.email && !D.mobile),
      onClick: () => {
        j(
          D.id,
          { status: 'sent', sentOn: new Date(), lastActivity: new Date() },
          { action: `MAF resent to ${D.name}`, kind: 'send' },
        )
        logAudit({ action: `Resent MAF to ${D.name}`, quoteId: q.id })
        i(`Resent to ${D.name}`)
      },
    },
    {
      label: 'Send reminder',
      icon: BellIcon,
      disabled: !mafFields.includes(D.status),
      onClick: () => b({ targets: [D], channel: 'Email' }),
    },
    {
      label: 'Copy link',
      icon: CopyIcon,
      disabled: completedMafStatuses.includes(D.status),
      onClick: () => z(D),
    },
    {
      label: 'Fill on behalf',
      icon: PenLineIcon,
      disabled: completedMafStatuses.includes(D.status),
      onClick: () => {
        logAudit({ action: `Started filling MAF on behalf of ${D.name}`, quoteId: q.id })
        l(`/maf/broker-${q.seq}-${D.id}`)
      },
    },
    {
      label: 'Upload paper MAF',
      icon: UploadIcon,
      disabled: completedMafStatuses.includes(D.status),
      onClick: () => C(D),
    },
    { divider: true, key: 'd' },
    {
      label: 'Cancel',
      icon: BanIcon,
      danger: true,
      disabled: completedMafStatuses.includes(D.status) || D.status === 'not_sent',
      onClick: () => p(D),
    },
  ]
  const H = () => {
    downloadText(
      'maf-status.csv',
      encodeCsv([
        [
          'Employee ID',
          'Name',
          'Tier',
          'Channel',
          'Sent on',
          'Last activity',
          'Status',
          'Disclosure',
        ],
        ...S.map((D) => [
          D.id,
          D.name,
          D.tier,
          D.channel,
          formatDate(D.sentOn),
          formatDateTime(D.lastActivity),
          mafStatus(D.status)?.label ?? D.status,
          canSeeMedical ? (D.disclosure ? 'Yes' : 'No') : 'Restricted',
        ]),
      ]),
    )
    i('MAF status exported (CSV)', 'info')
    logAudit({ action: 'Exported MAF status CSV', quoteId: q.id })
  }
  const K = S.find((D) => D.id === m)
  return (
    <div className="space-y-6">
      <section aria-label="MAF progress" className="rounded-lg border border-line p-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-h2">
              {_}
              {' of '}
              {E}
              {' completed ('}
              {R}
              {'%)'}
            </p>
            <p className="text-caption text-muted">
              {(de = mafGroups.find((D) => D.id === A.template)) == null ? undefined : de.name}
              {' · sent '}
              {formatDate(A.sentAt)}
              {' by '}
              {(T = A.channel) == null ? undefined : T.toLowerCase()}
              {' · reminders '}
              {A.reminders ? `every ${A.reminders.every} days (max ${A.reminders.max})` : 'off'}
            </p>
          </div>
          <div className="text-end">
            <p className={`text-h3 ${Q <= 3 ? 'text-danger' : ''}`}>
              {Q >= 0 ? `Due in ${Q} day${Q === 1 ? '' : 's'}` : `Overdue by ${-Q} days`}
            </p>
            <p className="text-caption text-muted">
              {formatDate(A.dueDate)}
              {' · policy starts '}
              {formatDate(q.startDate)}
            </p>
          </div>
        </div>
        <div
          className="mt-3 h-3 overflow-hidden rounded bg-wf-200"
          role="progressbar"
          aria-valuenow={R}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="MAF completion"
        >
          <div className="h-full bg-primary" style={{ width: `${R}%` }} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by MAF status">
          <button
            type="button"
            aria-pressed={c === 'all'}
            onClick={() => o('all')}
            className={`h-8 rounded-pill border px-3 text-caption ${c === 'all' ? 'border-primary bg-primary-soft text-primary' : 'border-control'}`}
          >
            {'All '}
            {E}
          </button>
          {Object.entries(mafStatuses)
            .filter(([D]) => D !== 'not_sent' || k.not_sent)
            .map(([D, q]) => (
              <button
                key={D}
                type="button"
                aria-pressed={c === D}
                onClick={() => o(D)}
                className={`h-8 rounded-pill border px-3 text-caption ${c === D ? 'border-primary bg-primary-soft text-primary' : 'border-control'}`}
              >
                {q.label} {k[D] ?? 0}
              </button>
            ))}
        </div>
      </section>
      <div className="grid gap-6 xl:grid-cols-2">
        <AiResult
          area="maf"
          title="MAF progress summary"
          deps={[_, I.length, A.log.length]}
          generate={() => summarizeMafProgress(A)}
          copyText={(D) =>
            [D.headline, D.risk, D.action, D.other].join(`
`)
          }
          render={(D) => (
            <div className="space-y-2">
              <p>{D.headline}</p>
              <p>{D.risk}</p>
              <p className="text-caption text-muted">{D.other}</p>
              {D.targets.length > 0 && (
                <AiSuggestion
                  compact
                  area="maf"
                  title={D.action}
                  acceptLabel={'Review & send SMS'}
                  quoteId={q.id}
                  auditText="Opened AI-suggested SMS reminder"
                  why="Members who opened but didn’t finish usually respond to SMS faster than another email. Nothing is sent until you confirm."
                  data={['Last activity', 'Form progress', 'Due date']}
                  onAccept={() =>
                    b({ targets: S.filter((q) => D.targets.includes(q.id)), channel: 'SMS' })
                  }
                />
              )}
            </div>
          )}
        />
        <div className="space-y-6">
          <AiInsight
            area="maf"
            title="Data-quality check on submitted forms"
            deps={[_]}
            generate={() => findMafMismatches(S)}
            emptyText="No mismatches between submitted forms and the census."
          >
            {(D) => (
              <div className="space-y-2">
                {D.map((mismatch) => (
                  <AiSuggestion
                    key={mismatch.member.id}
                    compact
                    area="maf"
                    title={`${mismatch.member.name}: ${mismatch.issues.join('; ')}`}
                    acceptLabel="Request correction"
                    quoteId={q.id}
                    auditText={`Requested correction from ${mismatch.member.name} (AI data check)`}
                    why="Compared each submitted form with the census used for pricing. A mismatch can change the premium or the member’s eligibility."
                    data={['Census', 'Submitted MAF']}
                    onEdit={() => f(mismatch.member.id)}
                    editLabel="Open form"
                    onAccept={() =>
                      j(
                        mismatch.member.id,
                        {
                          status: 'in_progress',
                          progress: 90,
                          correction: `Please check: ${mismatch.issues.join('; ')}`,
                        },
                        {
                          action: `Correction requested from ${mismatch.member.name}`,
                          kind: 'correction',
                        },
                      )
                    }
                  />
                ))}
              </div>
            )}
          </AiInsight>
          {canSeeMedical ? (
            <AiResult
              area="maf"
              title="Group disclosure summary (for review)"
              deps={[_]}
              generate={() => {
                const D = summarizeDisclosures(S)
                return D.rows.length ? D : null
              }}
              emptyText="No medical conditions declared so far."
              copyText={(D) => `${D.group}
${D.rows.map(
  (q) => `${q.member} (${q.who}): ${q.condition}, since ${q.since}; ${q.treatment}; ${q.status}`,
).join(`
`)}`}
              render={(D) => (
                <div>
                  <p className="mb-2 text-caption font-medium">
                    {'A neutral summary of what members declared. Not an underwriting decision.'}
                  </p>
                  <p className="mb-2">{D.group}</p>
                  <ul className="space-y-1 text-caption">
                    {D.rows.map((q) => (
                      <li key={q.member + q.condition}>
                        {'• '}
                        <button
                          type="button"
                          className="text-primary hover:underline"
                          onClick={() => f(q.memberId)}
                        >
                          {q.member}
                        </button>
                        {' ('}
                        {q.who}
                        {'): '}
                        {q.condition}
                        {', since '}
                        {q.since}
                        {'. '}
                        {q.status}
                        {'.'}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            />
          ) : (
            <div className="rounded-lg border border-dashed border-control p-4">
              <HiddenMedicalDetails text="Disclosure summary is only visible to brokers and underwriters with medical-data access." />
            </div>
          )}
        </div>
      </div>
      <Card
        bodyClass="p-0"
        title="Members"
        actions={
          <>
            <Button
              size="sm"
              variant="secondary"
              icon={BellIcon}
              disabled={!I.length}
              onClick={() => b({ targets: I, channel: 'Email' })}
            >
              {'Remind all pending ('}
              {I.length}
              {')'}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon={RotateCwIcon}
              disabled={!U.length}
              onClick={() => {
                U.forEach((D) =>
                  j(
                    D.id,
                    {
                      status: 'sent',
                      sentOn: new Date(),
                      lastActivity: new Date(),
                      email: D.email.replace('crescentmedcal', 'crescentmedical'),
                    },
                    { action: `Resent to ${D.name} with corrected email`, kind: 'send' },
                  ),
                )
                logAudit({ action: `Resent ${U.length} failed MAFs`, quoteId: q.id })
                i(`Resent ${U.length} failed`)
              }}
            >
              {'Resend failed ('}
              {U.length}
              {')'}
            </Button>
            <Button size="sm" variant="ghost" icon={DownloadIcon} onClick={H}>
              {'Export status'}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon={DownloadIcon}
              onClick={() => {
                i(`${_} completed MAFs bundled as ZIP (preview downloads are disabled)`, 'info')
                logAudit({ action: `Downloaded ${_} completed MAFs (ZIP)`, quoteId: q.id })
              }}
            >
              {'All completed (ZIP)'}
            </Button>
          </>
        }
      >
        <div className="border-b border-line p-4">
          <SearchInput
            className="max-w-xs"
            value={d}
            onChange={u}
            placeholder="Search members"
            label="Search members"
          />
        </div>
        <div className="max-h-[560px] overflow-auto">
          <table className="w-full min-w-[960px]">
            <thead className="sticky top-0 z-[1]">
              <tr>
                {[
                  'Name',
                  'Tier',
                  'Channel',
                  'Sent on',
                  'Last activity',
                  'Status',
                  'Disclosure',
                  '',
                ].map((D, q) => (
                  <th key={q} className="wf-th">
                    {D || <span className="sr-only">{'Actions'}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {$.map((D) => (
                <tr
                  key={D.id}
                  className="cursor-pointer hover:bg-primary-soft"
                  onClick={() => f(D.id)}
                >
                  <td className="wf-td">
                    <span className="font-medium">{D.name}</span>
                    <span className="block text-caption text-muted">
                      {D.id}
                      {D.correction ? ' · correction requested' : ''}
                      {D.reviewed ? ' · reviewed' : ''}
                    </span>
                  </td>
                  <td className="wf-td whitespace-nowrap">{D.tier}</td>
                  <td className="wf-td">{D.channel}</td>
                  <td className="wf-td whitespace-nowrap">{formatDate(D.sentOn)}</td>
                  <td className="wf-td whitespace-nowrap text-muted">
                    {D.lastActivity ? formatDateTime(D.lastActivity) : '—'}
                  </td>
                  <td className="wf-td">
                    <MafStatusBadge status={D.status} />
                    {D.status === 'in_progress' && (
                      <span className="ms-1 text-caption text-muted">
                        {D.progress}
                        {'%'}
                      </span>
                    )}
                  </td>
                  <td className="wf-td">
                    {completedMafStatuses.includes(D.status) ? (
                      canSeeMedical ? (
                        D.disclosure ? (
                          <Badge tone="info">{'Yes'}</Badge>
                        ) : (
                          'No'
                        )
                      ) : (
                        <HiddenMedicalDetails text="Restricted" />
                      )
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="wf-td" onClick={(q) => q.stopPropagation()}>
                    <DropdownMenu label={`Actions for ${D.name}`} items={B(D)} />
                  </td>
                </tr>
              ))}
              {$.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted">
                    {'No members with this status.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card title="Activity log" subtitle="Every send, open, reminder, correction and submission">
          <div className="max-h-80 overflow-y-auto ps-2">
            <ol className="space-y-3 border-s border-line ps-5">
              {A.log.map((D) => (
                <li key={D.id} className="relative">
                  <span className="absolute -start-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-primary bg-white" />
                  <p>{D.action}</p>
                  <p className="text-caption text-muted">
                    {formatDateTime(D.at)}
                    {' · '}
                    {D.actor}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </Card>
        <Card title="Submit to underwriting">
          <div className="space-y-3">
            <SelectField
              label="Minimum completion rule"
              placeholder={null}
              value={String(A.minCompletion)}
              onChange={(D) =>
                updateMaf(q.id, (q) => ({ ...q, minCompletion: Number(D.target.value) }), {
                  action: `Minimum completion set to ${D.target.value}%`,
                  kind: 'config',
                })
              }
              options={['100', '90', '80'].map((D) => ({
                value: D,
                label: `${D}% of forms submitted`,
              }))}
              help="Flagged forms must also be reviewed"
            />
            <span title={te || 'Ready to submit'} className="block">
              <Button
                className="w-full"
                disabled={!ie || A.submittedToUw}
                onClick={() => N(true)}
                aria-describedby="uw-why"
              >
                {A.submittedToUw ? 'Submitted to underwriting' : 'Submit to underwriting'}
              </Button>
            </span>
            <p id="uw-why" className="text-caption text-muted">
              {te || `All conditions met: ${R}% complete, flagged forms reviewed.`}
            </p>
          </div>
        </Card>
      </div>
      {K && (
        <MemberDrawer
          q={q}
          member={K}
          onClose={() => f(null)}
          onReminder={(D) => b({ targets: D, channel: 'Email' })}
        />
      )}
      <ReminderDialog
        open={!!v}
        onClose={() => b(null)}
        q={{ ...q, maf: A }}
        targets={(v == null ? undefined : v.targets) ?? []}
        defaultChannel={v == null ? undefined : v.channel}
      />
      <Dialog
        open={!!h}
        onClose={() => C(null)}
        title={`Upload paper MAF · ${(h == null ? undefined : h.name) ?? ''}`}
        footer={
          <Button variant="secondary" onClick={() => C(null)}>
            {'Cancel'}
          </Button>
        }
      >
        <p className="mb-3 text-caption text-muted">
          {
            'Upload a signed scan (PDF or photo). The form is marked submitted and flagged for review.'
          }
        </p>
        <label className="flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed border-control bg-wf-50 p-8 text-center focus-within:ring-2 focus-within:ring-primary">
          <UploadIcon className="mb-2 h-6 w-6 text-muted" aria-hidden />
          {'Choose file'}
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="sr-only"
            onChange={(D) => {
              const file = D.target.files?.[0]
              if (file && h) {
                j(
                  h.id,
                  {
                    status: 'needs_review',
                    progress: 100,
                    paper: true,
                    documents: [
                      { name: file.name, size: `${Math.max(1, Math.round(file.size / 1024))} KB` },
                    ],
                    signature: { name: h.name, at: new Date(), ip: 'Paper form' },
                    prior: { insured: false },
                  },
                  { action: `Paper MAF uploaded for ${h.name}`, kind: 'submit' },
                )
                logAudit({ action: `Uploaded paper MAF for ${h.name}`, quoteId: q.id })
                i('Paper MAF uploaded')
                C(null)
              }
            }}
          />
        </label>
      </Dialog>
      <ConfirmDialog
        open={!!y}
        onClose={() => p(null)}
        danger
        confirmLabel="Cancel form"
        title={`Cancel ${(y == null ? undefined : y.name) ?? ''}’s form?`}
        body="The link stops working. Use this if the employee left or won’t be covered. You can send a new form later."
        onConfirm={() => {
          if (!y) return
          j(
            y.id,
            { status: 'not_sent', channel: '—' },
            { action: `MAF cancelled for ${y.name}`, kind: 'cancel' },
          )
          logAudit({ action: `Cancelled MAF for ${y.name}`, quoteId: q.id })
          p(null)
          i('Form cancelled')
        }}
      />
      <ConfirmDialog
        open={x}
        onClose={() => N(false)}
        confirmLabel="Submit"
        title="Submit MAFs to underwriting?"
        body={`${_} completed forms, the census and the quote go to Orient underwriting for final review. AI summaries are not sent as decisions.`}
        onConfirm={() => {
          updateMaf(q.id, (D) => ({ ...D, submittedToUw: true }), {
            action: `Submitted ${_} MAFs to underwriting`,
            kind: 'submit',
          })
          logAudit({ action: `Submitted ${_} MAFs to underwriting`, quoteId: q.id })
          updateQuote(q.id, { status: 'final_review' })
          N(false)
          i('Submitted to underwriting')
        }}
      />
    </div>
  )
}
