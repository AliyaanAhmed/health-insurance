import type { BrokerIconProps } from '../../components/icons'
import type { BrokerQuote, MafRecord } from '../../state/BrokerProvider'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CircleCheckIcon,
  CircleExclamationPointIcon,
  ClockIcon,
  DownloadIcon,
  HeartPulseIcon,
  LockIcon,
  PlusIcon,
  TrashIcon,
} from '../../components/icons'
import { LanguageToggle } from '../../components/layout/BrokerLayout'
import * as React from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useBroker } from '../../state/BrokerProvider'
import { useToast } from '../../components/ui/ToastProvider'
import { completedMafStatuses, defaultMafSections } from '../../data/planCatalog'
import { formatDate, formatDateTime, parseDateOfBirth } from '../../lib/formatters'
import { Button } from '../../components/ui/Button'
import { Illustration } from '../../components/ui/Illustration'
import { Alert } from '../../components/ui/Feedback'
import {
  Checkbox,
  SegmentedControl,
  SelectField,
  TextArea,
  TextInput,
} from '../../components/ui/Fields'
import { StepIndicator } from '../../components/ui/PageLayout'
const memberFormSteps = [
  'Personal details',
  'Dependants',
  'Medical questions',
  'Prior cover',
  'Declaration & signature',
]
const isEmiratesId = (e: string) => /^784-?\d{4}-?\d{7}-?\d$/.test(e.trim())
const isValidSignature = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
type Member = MafRecord['members'][number]
type MemberLink = {
  state: 'expired' | 'submitted' | 'ok' | 'invalid'
  q?: BrokerQuote
  m?: Member
  onBehalf?: boolean
}
type MedicalDetails = Partial<
  Pick<Member['disclosures'][number], 'who' | 'condition' | 'since' | 'treatment' | 'status'>
>
type MemberDraft = {
  name: string
  dob: string
  gender: string
  nationality: string
  eid: string
  mobile: string
  email: string
  dependants: { id: string; name: string; relation: string; dob: string; gender: string }[]
  answers: Record<string, string | null>
  details: Partial<Record<string, MedicalDetails>>
  prior: { insured: string | null; insurer: string; end: string; declined: string | null }
  decl1: boolean
  decl2: boolean
  sigMode: string
  sigText: string
  sigDrawn: boolean
}

function MemberFormLayout({
  children,
  company,
  footer,
}: React.PropsWithChildren<{ company?: string; footer?: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="flex h-header items-center gap-3 border-b border-line bg-white px-4">
        <span className="flex h-9 w-9 items-center justify-center rounded bg-primary-soft">
          <HeartPulseIcon className="h-5 w-5 text-primary" aria-hidden />
        </span>
        <span className="font-display text-[18px] tracking-[-0.5px] text-ink" dir="ltr">
          <strong className="font-extrabold">{'Insure'}</strong>
          <span className="font-medium text-primary">{'AI Health'}</span>
        </span>
        <LanguageToggle className="ms-auto" />
      </header>
      <div className={`mx-auto w-full max-w-md px-4 py-6 ${footer ? 'pb-32' : ''}`}>
        {company && (
          <p className="eyebrow mb-3">
            {'Member form · '}
            {company}
          </p>
        )}
        {children}
        <p className="mt-6 text-center text-caption text-muted">
          <LockIcon className="me-1 inline h-3 w-3" aria-hidden />
          {'Your answers are encrypted and shared only with the insurer.'}
        </p>
      </div>
      {footer && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white px-4 py-3 shadow-card">
          <div className="mx-auto flex max-w-md items-center gap-3">{footer}</div>
        </div>
      )}
    </div>
  )
}
function FormResult({
  icon: Icon,
  title,
  body,
  children,
}: React.PropsWithChildren<{
  icon: React.ComponentType<BrokerIconProps>
  title: string
  body: React.ReactNode
}>) {
  return (
    <MemberFormLayout>
      <div className="wf-card p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft">
          <Icon className="h-7 w-7 text-primary" aria-hidden />
        </span>
        <h1 className="mt-4 text-h2">{title}</h1>
        <p className="mt-2 text-muted">{body}</p>
        {children}
      </div>
    </MemberFormLayout>
  )
}
type SignatureEvent = React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>

function SignaturePad({ onChange }: { onChange: (signed: boolean) => void }) {
  const t = React.useRef<HTMLCanvasElement>(null)
  const r = React.useRef(false)
  const [a, s] = React.useState(false)
  React.useEffect(() => {
    const u = t.current
    const m = u?.getContext('2d')
    if (!u || !m) return
    u.width = u.offsetWidth * 2
    u.height = u.offsetHeight * 2
    m.scale(2, 2)
    m.lineWidth = 2
    m.lineCap = 'round'
    m.strokeStyle = '#424242'
  }, [])
  const i = (u: SignatureEvent): [number, number] => {
    const m = u.currentTarget.getBoundingClientRect()
    const f = 'touches' in u ? u.touches[0] : u
    return [f.clientX - m.left, f.clientY - m.top]
  }
  const l = (u: SignatureEvent) => {
    const m = t.current?.getContext('2d')
    if (!m) return
    r.current = true
    m.beginPath()
    m.moveTo(...i(u))
  }
  const c = (u: SignatureEvent) => {
    if (!r.current) return
    u.preventDefault()
    const m = t.current?.getContext('2d')
    if (!m) return
    m.lineTo(...i(u))
    m.stroke()
    if (!a) {
      s(true)
      onChange(true)
    }
  }
  const o = () => {
    r.current = false
  }
  const d = () => {
    const u = t.current
    u?.getContext('2d')?.clearRect(0, 0, u.width, u.height)
    s(false)
    onChange(false)
  }
  return (
    <div>
      <canvas
        ref={t}
        aria-label="Signature pad: draw your signature"
        className="h-40 w-full touch-none rounded border border-control bg-white"
        onMouseDown={l}
        onMouseMove={c}
        onMouseUp={o}
        onMouseLeave={o}
        onTouchStart={l}
        onTouchMove={c}
        onTouchEnd={o}
      />
      <div className="mt-1 flex justify-between text-caption text-muted">
        <span>{'Sign with your finger or mouse'}</span>
        <button type="button" onClick={d} className="text-primary hover:underline">
          {'Clear'}
        </button>
      </div>
    </div>
  )
}
export function MemberFormPage() {
  const { token } = useParams()
  const { quotes, updateMaf, logAudit, broker, signedIn } = useBroker()
  const l = useToast()
  const c = useNavigate()
  const o = quotes.find(($) => $.seq === 2)
  const d = React.useMemo<MemberLink>(() => {
    var I
    if (token === 'expired') return { state: 'expired', q: o }
    if (token === 'submitted')
      return { state: 'submitted', q: o, m: o?.maf?.members.find((U) => U.status === 'submitted') }
    if (token === 'demo') {
      const U =
        o?.maf?.members.find((j) => j.id === 'C002') ??
        o?.maf?.members.find((j) => j.status === 'opened')
      if (!U) return { state: 'invalid' }
      return completedMafStatuses.includes(U.status)
        ? { state: 'submitted', q: o, m: U }
        : { state: 'ok', q: o, m: U }
    }
    const $ = /^broker-(\d+)-(.+)$/.exec(token || '')
    if ($) {
      const U = quotes.find((z) => String(z.seq) === $[1])
      const j =
        (I = U == null ? undefined : U.maf) == null
          ? undefined
          : I.members.find((z) => z.id === $[2])
      if (U && j)
        return {
          state: completedMafStatuses.includes(j.status) ? 'submitted' : 'ok',
          q: U,
          m: j,
          onBehalf: true,
        }
    }
    return { state: 'invalid' }
  }, [token, quotes, o])
  const { q, m, onBehalf } = d
  const [v, b] = React.useState(onBehalf ? 'form' : 'landing')
  const [h, C] = React.useState({
    mode: 'Date of birth',
    dob: '',
    code: '',
    sent: false,
    err: '',
    tries: 3,
  })
  const [y, p] = React.useState(0)
  const [x, N] = React.useState<Record<string, string>>({})
  const A = q && m ? q.census.filter(($) => $.employeeNo === m.id && $.relation !== 'Employee') : []
  const [S, k] = React.useState<MemberDraft>(() => ({
    name: (m == null ? undefined : m.name) ?? '',
    dob: (m == null ? undefined : m.dob) ?? '',
    gender: (m == null ? undefined : m.gender) ?? '',
    nationality: (m == null ? undefined : m.nationality) ?? '',
    eid: '',
    mobile: (m == null ? undefined : m.mobile) ?? '',
    email: (m == null ? undefined : m.email) ?? '',
    dependants: A.map(($) => ({
      id: $.id,
      name: $.name,
      relation: $.relation,
      dob: $.dob,
      gender: $.gender,
    })),
    answers: Object.fromEntries(defaultMafSections.map(($) => [$.id, null])),
    details: {},
    prior: { insured: null, insurer: '', end: '', declined: null },
    decl1: false,
    decl2: false,
    sigMode: 'Type',
    sigText: '',
    sigDrawn: false,
  }))
  if (
    (React.useEffect(() => {
      if (onBehalf) {
        b('form')
      }
    }, [onBehalf]),
    d.state === 'invalid')
  )
    return (
      <FormResult
        icon={CircleExclamationPointIcon}
        title="This link isn’t valid"
        body="Check you opened the full link from your email or SMS. If it still doesn’t work, ask your HR team to resend it."
      />
    )
  if (d.state === 'expired')
    return (
      <FormResult
        icon={ClockIcon}
        title="This link has expired"
        body={`The form for ${q?.company ?? 'your company'} closed on ${formatDate(q?.maf?.dueDate)}. Ask your HR team or ${broker.agency} to send a new link.`}
      />
    )
  if (d.state === 'submitted' && v !== 'done')
    return (
      <FormResult
        icon={CircleCheckIcon}
        title="Already submitted"
        body={`${(m == null ? undefined : m.name) ?? 'This form'} was submitted${m != null && m.signature ? ` on ${formatDateTime(m.signature.at)}` : ''}. There’s nothing more to do.`}
      >
        <Button
          variant="secondary"
          icon={DownloadIcon}
          className="mt-4"
          onClick={() => l('Copy of your form (preview downloads are disabled)', 'info')}
        >
          {'Download a copy'}
        </Button>
      </FormResult>
    )
  if (!q?.maf || !m) {
    return (
      <FormResult
        icon={CircleExclamationPointIcon}
        title="This link isn’t valid"
        body="Ask your HR team to resend it."
      />
    )
  }

  const E = [
    { id: 'self', label: `${S.name || 'Me'} (me)` },
    ...S.dependants.map(($) => ({ id: $.id, label: `${$.name || 'Dependant'} (${$.relation})` })),
  ]
  const _ = ($: Partial<MemberDraft>) => k((I) => ({ ...I, ...$ }))
  const R = Math.round((y / memberFormSteps.length) * 100)
  const Q = () => {
    const $: Record<string, string> = {}
    if (y === 0) {
      if (!S.name.trim()) {
        $.name = 'Enter your full name'
      }
      if (!parseDateOfBirth(S.dob)) {
        $.dob = 'Use DD-MM-YYYY, e.g. 14-03-1984'
      }
      if (!S.gender) {
        $.gender = 'Choose one'
      }
      if (!S.nationality.trim()) {
        $.nationality = 'Enter your nationality'
      }
      if (!isEmiratesId(S.eid)) {
        $.eid = 'Emirates ID looks like 784-1990-1234567-1'
      }
      if (!S.mobile.trim()) {
        $.mobile = 'Enter your mobile number'
      }
      if (!isValidSignature(S.email)) {
        $.email = 'Enter a valid email'
      }
    }
    if (y === 1) {
      S.dependants.forEach((I, U) => {
        if (!I.name.trim()) {
          $[`d${U}name`] = 'Name required'
        }
        if (!parseDateOfBirth(I.dob)) {
          $[`d${U}dob`] = 'Use DD-MM-YYYY'
        }
      })
    }
    if (y === 2) {
      defaultMafSections.forEach((I) => {
        var U
        if (
          (S.answers[I.id] == null && ($[I.id] = 'Answer yes or no'), S.answers[I.id] === 'Yes')
        ) {
          const j = S.details[I.id] ?? {}
          if (!j.who) {
            $[`${I.id}who`] = 'Who is this about?'
          }
          if (!((U = j.condition) != null && U.trim())) {
            $[`${I.id}cond`] = 'Describe the condition'
          }
        }
      })
    }
    if (y === 3) {
      if (S.prior.insured == null) {
        $.insured = 'Answer yes or no'
      }
      if (S.prior.insured === 'Yes' && !S.prior.insurer.trim()) {
        $.insurer = 'Enter the insurer'
      }
      if (S.prior.declined == null) {
        $.declined = 'Answer yes or no'
      }
    }
    if (y === 4 && (!S.decl1 || !S.decl2)) {
      $.decl = 'Tick both statements to continue'
    }
    if (
      y === 4 &&
      (S.sigMode === 'Type'
        ? S.sigText.trim().toLowerCase() !== S.name.trim().toLowerCase()
        : !S.sigDrawn)
    ) {
      $.sig = S.sigMode === 'Type' ? 'Type your full name exactly as above' : 'Draw your signature'
    }
    N($)
    if (Object.keys($).length) {
      setTimeout(() => {
        var I
        return (I = document.querySelector('[aria-invalid="true"], [role="alert"]')) == null
          ? undefined
          : I.scrollIntoView({ block: 'center' })
      }, 0)
    }
    return !Object.keys($).length
  }
  const re = () => {
    updateMaf(
      q.id,
      ($) => ({
        ...$,
        members: $.members.map((I) =>
          I.id === m.id
            ? {
                ...I,
                status: 'in_progress',
                progress: Math.max(I.progress, R),
                lastActivity: new Date(),
              }
            : I,
        ),
      }),
      { actor: onBehalf ? broker.name : m.name, action: `Saved progress (${R}%)`, kind: 'open' },
    )
    b('saved')
  }
  const ie = () => {
    if (!Q()) return
    if (y < memberFormSteps.length - 1) {
      p(y + 1)
      window.scrollTo({ top: 0 })
      updateMaf(q.id, (U) => ({
        ...U,
        members: U.members.map((j) =>
          j.id === m.id
            ? {
                ...j,
                status: 'in_progress',
                progress: Math.max(
                  j.progress,
                  Math.round(((y + 1) / memberFormSteps.length) * 100),
                ),
                lastActivity: new Date(),
              }
            : j,
        ),
      }))
      return
    }
    const $ = defaultMafSections
      .filter((U) => S.answers[U.id] === 'Yes')
      .map((U) => {
        var B
        const j = S.details[U.id] ?? {}
        return {
          who:
            j.who === 'self'
              ? 'self'
              : ((B = S.dependants.find((H) => H.id === j.who)) == null
                    ? undefined
                    : B.relation) === 'Spouse'
                ? 'spouse'
                : 'child',
          question: U.id,
          condition: j.condition ?? '',
          since: j.since || '—',
          treatment: j.treatment || '—',
          status: j.status || 'Not stated',
        }
      })
    const I =
      S.dob !== m.dob
        ? [{ field: 'Date of birth', census: m.dob, maf: S.dob }]
        : S.dependants.length !== A.length
          ? [
              {
                field: 'Dependants',
                census: String(A.length),
                maf: String(S.dependants.length),
              },
            ]
          : []
    updateMaf(
      q.id,
      (U) => ({
        ...U,
        members: U.members.map((j) =>
          j.id === m.id
            ? {
                ...j,
                status: $.length || I.length ? 'needs_review' : 'submitted',
                progress: 100,
                lastActivity: new Date(),
                disclosures: $,
                disclosure: $.length > 0,
                mismatch: I,
                correction: null,
                onBehalf: !!onBehalf,
                email: S.email,
                mobile: S.mobile,
                signature: {
                  name: S.name,
                  at: new Date(),
                  ip: onBehalf ? 'Broker portal' : '5.195.44.12',
                },
                prior: {
                  insured: S.prior.insured === 'Yes',
                  insurer: S.prior.insurer,
                  end: S.prior.end,
                },
              }
            : j,
        ),
      }),
      {
        actor: onBehalf ? broker.name : m.name,
        action: onBehalf ? `MAF filled on behalf of ${m.name}` : 'Submitted MAF',
        kind: 'submit',
      },
    )
    logAudit({
      action: onBehalf ? `Submitted MAF on behalf of ${m.name}` : `${m.name} submitted MAF`,
      quoteId: q.id,
      actor: onBehalf ? broker.name : m.name,
      role: onBehalf ? 'broker' : 'member',
    })
    b('done')
  }
  if (v === 'landing')
    return (
      <MemberFormLayout company={q.company}>
        <div className="wf-card p-5">
          <Illustration name="form" className="mb-2 h-24 w-28" />
          <h1 className="text-h2">{'Health form for your new medical cover'}</h1>
          <p className="mt-2 text-muted">
            {q.company}
            {' is setting up group medical insurance through '}
            {broker.agency}
            {'. Please complete this form for you and your family.'}
          </p>
          <ul className="mt-4 space-y-2 text-body">
            <li>{'• Your personal details and Emirates ID'}</li>
            <li>
              {'• Your dependants ('}
              {A.length}
              {' from your employer’s list)'}
            </li>
            <li>
              {'• '}
              {defaultMafSections.length}
              {' yes/no health questions'}
            </li>
            <li>{'• Your current insurance, then sign'}</li>
          </ul>
          <p className="mt-4 flex items-center gap-2 text-caption text-muted">
            <ClockIcon className="h-4 w-4" aria-hidden />
            {' About 10 minutes · due '}
            {formatDate(q.maf.dueDate)}
          </p>
          {m.correction && (
            <div className="mt-4">
              <Alert type="warning" title="Your broker asked for a correction">
                {m.correction}
              </Alert>
            </div>
          )}
          <Button size="lg" className="mt-5 w-full" onClick={() => b('verify')}>
            {m.progress > 0 ? `Continue (${m.progress}% done)` : 'Start'}
          </Button>
        </div>
        {signedIn && (
          <p className="mt-4 text-center text-caption">
            <Link to="/sitemap" className="text-primary hover:underline">
              {'← Back to the broker portal (wireframe)'}
            </Link>
          </p>
        )}
      </MemberFormLayout>
    )
  if (v === 'verify')
    return (
      <MemberFormLayout company={q.company}>
        <form
          className="wf-card space-y-4 p-5"
          noValidate
          onSubmit={($) => {
            if (($.preventDefault(), h.mode === 'Date of birth')) {
              if (h.dob.trim() !== m.dob)
                return C({
                  ...h,
                  err: `That doesn’t match our records. ${h.tries - 1} attempt${h.tries - 1 === 1 ? '' : 's'} left.`,
                  tries: h.tries - 1,
                })
            } else if (!/^\d{6}$/.test(h.code)) return C({ ...h, err: 'Enter the 6-digit code' })
            b('form')
          }}
        >
          <h1 className="text-h2">{'Confirm it’s you'}</h1>
          <SegmentedControl
            label="Verification method"
            value={h.mode}
            onChange={($) => C({ ...h, mode: $, err: '' })}
            options={['Date of birth', 'One-time code']}
          />
          {h.mode === 'Date of birth' ? (
            <TextInput
              label="Your date of birth"
              inputMode="numeric"
              placeholder="DD-MM-YYYY"
              value={h.dob}
              error={h.err}
              onChange={($) => C({ ...h, dob: $.target.value, err: '' })}
              help={`Wireframe demo: ${m.dob}`}
            />
          ) : h.sent ? (
            <TextInput
              label={`Code sent to ${m.mobile ? m.mobile.replace(/\d(?=\d{2})/g, '•') : 'your email'}`}
              inputMode="numeric"
              value={h.code}
              error={h.err}
              onChange={($) => C({ ...h, code: $.target.value, err: '' })}
              help="Wireframe demo: any 6 digits"
            />
          ) : (
            <Button variant="secondary" className="w-full" onClick={() => C({ ...h, sent: true })}>
              {'Send me a code'}
            </Button>
          )}
          {h.tries <= 0 ? (
            <Alert type="error">{'Too many attempts. Use a one-time code instead.'}</Alert>
          ) : (
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={h.mode === 'One-time code' && !h.sent}
            >
              {'Continue'}
            </Button>
          )}
        </form>
      </MemberFormLayout>
    )
  if (v === 'saved')
    return (
      <FormResult
        icon={CircleCheckIcon}
        title="Progress saved"
        body={`Use the same link to continue any time before ${formatDate(q.maf.dueDate)}.`}
      >
        <Button className="mt-4" variant="secondary" onClick={() => b('form')}>
          {'Keep going now'}
        </Button>
      </FormResult>
    )
  if (v === 'done')
    return (
      <FormResult
        icon={CircleCheckIcon}
        title="Thank you, your form is submitted"
        body={`Reference MAF-${q.seq}-${m.id}. ${onBehalf ? `Submitted on behalf of ${m.name}.` : 'We’ve emailed you a copy.'} Your broker will contact you if anything else is needed.`}
      >
        <Button
          variant="secondary"
          icon={DownloadIcon}
          className="mt-4"
          onClick={() => l('Copy of your form (preview downloads are disabled)', 'info')}
        >
          {'Download a copy'}
        </Button>
        {(onBehalf || signedIn) && (
          <div className="mt-3">
            <Button variant="ghost" onClick={() => c(`/quotes/${q.id}?tab=maf`)}>
              {'Back to MAF tracker'}
            </Button>
          </div>
        )}
      </FormResult>
    )
  const te = ($: string | null, I: (value: string) => void, U: string, j?: string) => (
    <div>
      <div role="radiogroup" aria-label={U} className="flex gap-2">
        {['Yes', 'No'].map((z) => (
          <button
            key={z}
            type="button"
            role="radio"
            aria-checked={$ === z}
            aria-invalid={!!j && $ == null}
            onClick={() => I(z)}
            className={`flex h-12 flex-1 items-center justify-center gap-2 rounded border text-[14px] font-semibold ${$ === z ? 'border-primary bg-primary-soft text-primary ring-1 ring-primary' : j && $ == null ? 'border-danger bg-white' : 'border-control bg-white text-ink hover:border-primary'}`}
          >
            {$ === z && <CircleCheckIcon className="h-4 w-4" aria-hidden />}
            {z}
          </button>
        ))}
      </div>
      {j && (
        <p className="mt-1 text-caption text-danger" role="alert">
          {j}
        </p>
      )}
    </div>
  )
  return (
    <MemberFormLayout
      company={q.company}
      footer={
        <>
          <Button
            variant="secondary"
            icon={ArrowLeftIcon}
            disabled={y === 0}
            onClick={() => {
              p(y - 1)
              N({})
              window.scrollTo({ top: 0 })
            }}
          >
            {'Back'}
          </Button>
          <span className="hidden flex-1 items-center justify-center gap-2 text-[13px] font-semibold text-ink min-[400px]:flex">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
            {y + 1}
            {'/'}
            {memberFormSteps.length}
          </span>
          <Button
            type="submit"
            form="maf-step"
            className="ms-auto min-w-[160px]"
            iconRight={ArrowRightIcon}
          >
            {y === memberFormSteps.length - 1 ? 'Sign and submit' : 'Continue'}
          </Button>
        </>
      }
    >
      {onBehalf && (
        <div className="mb-4">
          <Alert type="warning" title={`Filling on behalf of ${m.name}`}>
            {'Recorded in the audit trail. Complete it with the employee present.'}
          </Alert>
        </div>
      )}
      <form
        id="maf-step"
        className="wf-card space-y-4 p-5"
        noValidate
        onSubmit={($) => {
          $.preventDefault()
          ie()
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow">
            {'Step '}
            {y + 1}
            {' of '}
            {memberFormSteps.length}
          </p>
          <StepIndicator total={memberFormSteps.length} current={y} labels={memberFormSteps} />
        </div>
        <h1 className="text-h2">{memberFormSteps[y]}</h1>
        {y === 0 && (
          <>
            <TextInput
              label="Full name (as on passport)"
              required
              value={S.name}
              error={x.name}
              onChange={($) => _({ name: $.target.value })}
            />
            <TextInput
              label="Date of birth"
              required
              placeholder="DD-MM-YYYY"
              inputMode="numeric"
              value={S.dob}
              error={x.dob}
              onChange={($) => _({ dob: $.target.value })}
            />
            <SelectField
              label="Gender"
              required
              value={S.gender}
              error={x.gender}
              onChange={($) => _({ gender: $.target.value })}
              options={['Male', 'Female']}
            />
            <TextInput
              label="Nationality"
              required
              value={S.nationality}
              error={x.nationality}
              onChange={($) => _({ nationality: $.target.value })}
            />
            <TextInput
              label="Emirates ID number"
              required
              placeholder="784-1990-1234567-1"
              inputMode="numeric"
              value={S.eid}
              error={x.eid}
              onChange={($) => _({ eid: $.target.value })}
            />
            <TextInput
              label="Mobile"
              required
              type="tel"
              value={S.mobile}
              error={x.mobile}
              onChange={($) => _({ mobile: $.target.value })}
            />
            <TextInput
              label="Email"
              required
              type="email"
              value={S.email}
              error={x.email}
              onChange={($) => _({ email: $.target.value })}
            />
          </>
        )}
        {y === 1 && (
          <>
            <p className="text-caption text-muted">
              {'From your employer’s list. Add or remove anyone who should be covered.'}
            </p>
            {S.dependants.length === 0 && (
              <p className="rounded border border-dashed border-control p-4 text-center text-muted">
                {'No dependants'}
              </p>
            )}
            {S.dependants.map(($, I) => (
              <fieldset key={$.id} className="space-y-3 rounded border border-line p-3">
                <legend className="px-1 text-caption font-medium">
                  {'Dependant '}
                  {I + 1}
                </legend>
                <TextInput
                  label="Full name"
                  value={$.name}
                  error={x[`d${I}name`]}
                  onChange={(U) =>
                    _({
                      dependants: S.dependants.map((j) =>
                        j.id === $.id ? { ...j, name: U.target.value } : j,
                      ),
                    })
                  }
                />
                <div className="grid grid-cols-2 gap-3">
                  <SelectField
                    label="Relation"
                    placeholder={null}
                    value={$.relation}
                    onChange={(U) =>
                      _({
                        dependants: S.dependants.map((j) =>
                          j.id === $.id ? { ...j, relation: U.target.value } : j,
                        ),
                      })
                    }
                    options={['Spouse', 'Son', 'Daughter']}
                  />
                  <TextInput
                    label="Date of birth"
                    placeholder="DD-MM-YYYY"
                    value={$.dob}
                    error={x[`d${I}dob`]}
                    onChange={(U) =>
                      _({
                        dependants: S.dependants.map((j) =>
                          j.id === $.id ? { ...j, dob: U.target.value } : j,
                        ),
                      })
                    }
                  />
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={TrashIcon}
                  onClick={() => _({ dependants: S.dependants.filter((U) => U.id !== $.id) })}
                >
                  {'Remove'}
                </Button>
              </fieldset>
            ))}
            <Button
              variant="secondary"
              icon={PlusIcon}
              className="w-full"
              onClick={() =>
                _({
                  dependants: [
                    ...S.dependants,
                    { id: `new${Date.now()}`, name: '', relation: 'Son', dob: '', gender: 'Male' },
                  ],
                })
              }
            >
              {'Add dependant'}
            </Button>
          </>
        )}
        {y === 2 &&
          defaultMafSections.map(($) => {
            var I
            var U
            var j
            var z
            var B
            return (
              <div key={$.id} className="border-b border-line pb-4 last:border-0">
                <p className="mb-2 font-medium">{$.text}</p>
                {te(
                  S.answers[$.id],
                  (H) => _({ answers: { ...S.answers, [$.id]: H } }),
                  $.text,
                  x[$.id],
                )}
                {S.answers[$.id] === 'Yes' && (
                  <div className="mt-3 space-y-3 rounded bg-wf-50 p-3">
                    <SelectField
                      label="Who is this about?"
                      required
                      value={((I = S.details[$.id]) == null ? undefined : I.who) ?? ''}
                      error={x[`${$.id}who`]}
                      onChange={(H) =>
                        _({
                          details: {
                            ...S.details,
                            [$.id]: { ...S.details[$.id], who: H.target.value },
                          },
                        })
                      }
                      options={E.map((H) => ({ value: H.id, label: H.label }))}
                    />
                    <TextInput
                      label="Condition or procedure"
                      required
                      value={((U = S.details[$.id]) == null ? undefined : U.condition) ?? ''}
                      error={x[`${$.id}cond`]}
                      onChange={(H) =>
                        _({
                          details: {
                            ...S.details,
                            [$.id]: { ...S.details[$.id], condition: H.target.value },
                          },
                        })
                      }
                    />
                    <TextInput
                      label="Since (year)"
                      inputMode="numeric"
                      value={((j = S.details[$.id]) == null ? undefined : j.since) ?? ''}
                      onChange={(H) =>
                        _({
                          details: {
                            ...S.details,
                            [$.id]: { ...S.details[$.id], since: H.target.value },
                          },
                        })
                      }
                    />
                    <TextArea
                      label="Treatment or medication"
                      rows={2}
                      value={((z = S.details[$.id]) == null ? undefined : z.treatment) ?? ''}
                      onChange={(H) =>
                        _({
                          details: {
                            ...S.details,
                            [$.id]: { ...S.details[$.id], treatment: H.target.value },
                          },
                        })
                      }
                    />
                    <SelectField
                      label="Current status"
                      value={((B = S.details[$.id]) == null ? undefined : B.status) ?? ''}
                      onChange={(H) =>
                        _({
                          details: {
                            ...S.details,
                            [$.id]: { ...S.details[$.id], status: H.target.value },
                          },
                        })
                      }
                      options={['Ongoing, controlled', 'Ongoing', 'Resolved']}
                    />
                  </div>
                )}
              </div>
            )
          })}
        {y === 3 && (
          <>
            <p className="font-medium">
              {'Are you currently covered by health insurance in the UAE?'}
            </p>
            {te(
              S.prior.insured,
              ($) => _({ prior: { ...S.prior, insured: $ } }),
              'Currently insured',
              x.insured,
            )}
            {S.prior.insured === 'Yes' && (
              <>
                <TextInput
                  label="Insurer"
                  required
                  value={S.prior.insurer}
                  error={x.insurer}
                  onChange={($) => _({ prior: { ...S.prior, insurer: $.target.value } })}
                />
                <TextInput
                  label="Policy end date"
                  placeholder="DD-MM-YYYY"
                  value={S.prior.end}
                  onChange={($) => _({ prior: { ...S.prior, end: $.target.value } })}
                />
              </>
            )}
            <p className="font-medium">
              {'Has an insurer ever declined you or added special terms?'}
            </p>
            {te(
              S.prior.declined,
              ($) => _({ prior: { ...S.prior, declined: $ } }),
              'Previously declined',
              x.declined,
            )}
          </>
        )}
        {y === 4 && (
          <div className="space-y-3">
            <Checkbox
              checked={S.decl1}
              onChange={($) => _({ decl1: $ })}
              label="The information I’ve given is true and complete. Leaving out a condition can mean a claim isn’t paid."
            />
            <Checkbox
              checked={S.decl2}
              onChange={($) => _({ decl2: $ })}
              label="I agree the insurer and its TPA may use this information to assess and administer cover for me and my dependants."
            />
            {x.decl && (
              <p className="text-caption text-danger" role="alert">
                {x.decl}
              </p>
            )}
            <hr className="my-2 border-line-subtle" />
            <p className="font-display text-h3 text-ink">{'E-signature'}</p>
            <SegmentedControl
              label="Signature type"
              value={S.sigMode}
              onChange={($) => _({ sigMode: $ })}
              options={['Type', 'Draw']}
            />
            {S.sigMode === 'Type' ? (
              <>
                <TextInput
                  label="Type your full name"
                  value={S.sigText}
                  error={x.sig}
                  onChange={($) => _({ sigText: $.target.value })}
                  help={`Must match: ${S.name}`}
                />
                {S.sigText && (
                  <p className="rounded border border-line p-3 font-[cursive] text-h2 italic">
                    {S.sigText}
                  </p>
                )}
              </>
            ) : (
              <>
                <SignaturePad onChange={($) => _({ sigDrawn: $ })} />
                {x.sig && (
                  <p className="text-caption text-danger" role="alert">
                    {x.sig}
                  </p>
                )}
              </>
            )}
            <p className="text-caption text-muted">
              {'Signed '}
              {formatDate(new Date())}
              {'. Your device details are recorded with your signature.'}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={re}
          className="text-[13px] font-semibold text-primary hover:underline"
        >
          {'Save and continue later'}
        </button>
      </form>
    </MemberFormLayout>
  )
}
