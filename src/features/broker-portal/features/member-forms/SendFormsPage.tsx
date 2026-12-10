import { defaultMafSections, mafGroups, mafSections } from '../../data/planCatalog'
import { useBlocker, useNavigate, useParams } from 'react-router-dom'
import { useBroker } from '../../state/BrokerProvider'
import { useToast } from '../../components/ui/ToastProvider'
import * as React from 'react'
import { seedMafMembers } from '../../data/blueOceanCensus'
import {
  addDays,
  daysBetween,
  formatDate,
  fromIsoDate,
  toIsoDate,
  today,
} from '../../lib/formatters'
import { Alert, Badge, EmptyState } from '../../components/ui/Feedback'
import { Button } from '../../components/ui/Button'
import { Breadcrumb } from '../../components/ui/Navigation'
import {
  Card,
  PageHeading,
  QuoteSummary,
  RadioCards,
  WizardFooter,
  WizardHeading,
} from '../../components/ui/PageLayout'
import {
  BellRingIcon,
  BuildingComplexIcon,
  CalendarDaysIcon,
  EyeIcon,
  FileTextIcon,
  LanguagesIcon,
  MailIcon,
  MessageSquareIcon,
  PenLineIcon,
  SearchIcon,
  SendIcon,
  UsersIcon,
} from '../../components/icons'
import { Checkbox, SelectField, TextArea, TextInput, Toggle } from '../../components/ui/Fields'
import { AiSuggestion } from '../../components/ai/AiFeedback'
import { ConfirmDialog, Dialog } from '../../components/ui/Overlay'
const sendSteps = ['Select members', 'Form & delivery', 'Review & send']
const sendDescriptions = [
  'Choose who receives a form. Fix missing contact details inline.',
  'Pick the template, sections, channel, due date and reminders.',
  'Check the summary and message previews, then send.',
]
type Recipient = ReturnType<typeof seedMafMembers>[number] & { selected: boolean }
type SendError = Partial<Record<'members' | 'due' | 'email' | 'sms' | 'sender', string>>
const channelOptions = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
const defaultEmailSubject = (e: Pick<Recipient, 'email' | 'mobile'>) =>
  !e.email && !e.mobile
    ? 'Missing email and mobile'
    : e.email
      ? channelOptions(e.email)
        ? e.mobile
          ? 'Valid'
          : 'Missing mobile'
        : 'Invalid email'
      : 'Missing email'
export const defaultEmailBody = (
  e: string,
  t: { name: string; company: string; due: string; link: string; sender: string },
) =>
  e
    .replaceAll('{Member Name}', t.name)
    .replaceAll('{Company}', t.company)
    .replaceAll('{Due Date}', t.due)
    .replaceAll('{Link}', t.link)
    .replaceAll('{Sender}', t.sender)
const reminderEmailBody = `Dear {Member Name},

{Company} is setting up group medical insurance for you and your family. Please complete your Member Application Form by {Due Date}. It takes about 10 minutes.

Start here: {Link}

Your answers go to the insurer only and are kept confidential.

Thank you,
{Sender}`
const defaultSmsBody =
  '{Company} health insurance: please complete your member form by {Due Date}: {Link}'
function SectionsPreview({ sections }: { sections: Record<string, boolean> }) {
  return (
    <ol className="space-y-3">
      {mafSections
        .filter((t) => sections[t.id])
        .map((t, r) => (
          <li key={t.id} className="rounded border border-line p-3">
            <p className="font-medium">
              {r + 1}
              {'. '}
              {t.label}
            </p>
            <p className="text-caption text-muted">
              {t.id === 'personal' &&
                'Full name, date of birth, gender, nationality, Emirates ID, mobile, email'}
              {t.id === 'dependants' &&
                'Spouse and children from the census, prefilled; add or remove'}
              {t.id === 'medical' &&
                `${defaultMafSections.length} yes/no questions; “Yes” asks who, condition, since when and treatment`}
              {t.id === 'prior' && 'Current insurer, policy end date, any declined claims'}
              {t.id === 'beneficiary' && 'Name, relation and share for death benefit'}
              {t.id === 'declaration' && 'Two confirmations, then draw or type a signature'}
            </p>
          </li>
        ))}
    </ol>
  )
}
export function SendFormsPage() {
  var D
  var q
  const { id } = useParams()
  const { getQuote, sendMaf, logAudit, broker, t } = useBroker()
  const l = useToast()
  const c = useNavigate()
  const o = getQuote(id)
  const [d, u] = React.useState(0)
  const [m, f] = React.useState(() =>
    o ? seedMafMembers(o.census, o.company).map((g) => ({ ...g, selected: true })) : [],
  )
  const [v, b] = React.useState('')
  const [h, C] = React.useState('')
  const [y, p] = React.useState(false)
  const [x, N] = React.useState({
    template: 'standard',
    sections: Object.fromEntries(mafSections.map((g) => [g.id, g.def])),
    channel: 'Email',
    language: 'English',
    dueDate: addDays(today(), 10) as Date | null,
    reminders: { on: true, every: 3, max: 3 },
    sender: `${broker.name}, ${broker.agency}`,
    subject: 'Action needed: your health insurance form',
    emailBody: reminderEmailBody,
    smsBody: defaultSmsBody,
  })
  const [A, S] = React.useState(false)
  const k = React.useRef(false)
  const [E, _] = React.useState(false)
  const R = useBlocker(
    ({ currentLocation, nextLocation }) =>
      E && !k.current && currentLocation.pathname !== nextLocation.pathname,
  )
  const [Q, re] = React.useState<SendError>({})
  const ie = React.useMemo(
    () =>
      m.filter(
        (g) =>
          (!h || g.tier === h) &&
          (!v || `${g.name} ${g.id}`.toLowerCase().includes(v.toLowerCase())) &&
          (!y || defaultEmailSubject(g) !== 'Valid'),
      ),
    [m, h, v, y],
  )
  if (!o)
    return (
      <EmptyState
        title="Quote not found"
        action={<Button onClick={() => c('/quotes')}>{'Back to quotes'}</Button>}
      />
    )
  const te = m.filter((g) => g.selected)
  const $ = ['Email', 'Both'].includes(x.channel)
  const I = ['SMS', 'Both'].includes(x.channel)
  const U =
    te.filter((g) => $ && !channelOptions(g.email || '') && (!I || !g.mobile)).length +
    te.filter((g) => x.channel === 'SMS' && !g.mobile).length
  const j = m.filter((g) => defaultEmailSubject(g) !== 'Valid')
  const z = {
    name: ((D = te[0]) == null ? undefined : D.name) ?? 'Member',
    company: o.company,
    due: formatDate(x.dueDate),
    link: 'https://maf.orient.ae/f/7Hk2pQ',
    sender: x.sender,
  }
  const B = (g: string, L: Partial<Recipient>) => {
    _(true)
    f((J) => J.map((he) => (he.id === g ? { ...he, ...L } : he)))
  }
  const H = [...new Set(m.map((g) => g.tier))]
  const K = (g: number) => {
    const L: SendError = {}
    if (g === 0 && !te.length) {
      L.members = 'Select at least one member'
    }
    if (g === 1) {
      if (!x.dueDate || x.dueDate <= today()) {
        L.due = 'Choose a due date after today'
      }
      if (x.channel !== 'Broker fills on behalf') {
        if ($ && !x.emailBody.includes('{Link}')) {
          L.email = 'The email must include {Link}'
        }
        if (I && !x.smsBody.includes('{Link}')) {
          L.sms = 'The SMS must include {Link}'
        }
        if (I && x.smsBody.length > 320) {
          L.sms = 'Keep the SMS under 320 characters (2 messages)'
        }
      }
      if (!x.sender.trim()) {
        L.sender = 'Sender name is required'
      }
    }
    re(L)
    return Object.keys(L).length === 0
  }
  const de = () => {
    if (K(d)) {
      _(true)
      u(d + 1)
    }
  }
  const T = () => {
    if (!x.dueDate) return
    k.current = true
    sendMaf(
      o.id,
      {
        ...x,
        dueDate: x.dueDate,
        reminders: x.reminders.on ? { every: x.reminders.every, max: x.reminders.max } : null,
      },
      m,
    )
    logAudit({
      action: `Sent MAF to ${te.length} members (${x.channel}, due ${formatDate(x.dueDate)})`,
      quoteId: o.id,
    })
    l(`MAF sent to ${te.length} members`)
    c(`/quotes/${o.id}?tab=maf`)
  }
  return (
    <div>
      <Breadcrumb
        items={[
          { label: t('Quotes'), to: '/quotes' },
          { label: o.company, to: `/quotes/${o.id}` },
          { label: 'Send MAF' },
        ]}
      />
      <PageHeading
        eyebrow="MAF"
        title="Send Member Application Forms"
        subtitle={`${o.company} accepted the quote. Each employee completes one form for themselves and their dependants.`}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-6">
          <WizardHeading
            eyebrow={`Step ${d + 1} of 3`}
            total={3}
            current={d}
            labels={sendSteps.map(t)}
            onJump={(g) => g < d && u(g)}
            title={t(sendSteps[d])}
            helper={sendDescriptions[d]}
          />
          {d === 0 && (
            <div className="space-y-4">
              {j.length > 0 && (
                <Alert
                  type="warning"
                  title={`${j.length} members have missing or invalid contact details`}
                  action={
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        p(true)
                        setTimeout(() => {
                          var g
                          return (g =
                            document.querySelector<HTMLElement>('[data-missing="true"]')) == null
                            ? undefined
                            : g.focus()
                        }, 50)
                      }}
                    >
                      {'Fix now'}
                    </Button>
                  }
                >
                  {
                    'They can’t receive the form until you add an email or mobile. You can still fill their form on their behalf.'
                  }
                </Alert>
              )}
              {Q.members && <Alert type="error">{Q.members}</Alert>}
              <Card
                bodyClass="p-0"
                title={`${te.length} of ${m.length} employees selected`}
                subtitle="One form per employee covers their dependants"
              >
                <div className="flex flex-wrap items-end gap-3 border-b border-line p-4">
                  <div className="relative w-64">
                    <SearchIcon className="absolute start-3 top-3 h-4 w-4 text-muted" aria-hidden />
                    <input
                      aria-label="Search members"
                      value={v}
                      onChange={(g) => b(g.target.value)}
                      placeholder="Search name or ID"
                      className="wf-input ps-9"
                    />
                  </div>
                  <SelectField
                    label="Coverage tier"
                    className="w-48"
                    value={h}
                    onChange={(g) => C(g.target.value)}
                    placeholder="All tiers"
                    options={H}
                  />
                  <Checkbox label="Missing contact only" checked={y} onChange={p} />
                </div>
                <div className="max-h-[520px] overflow-auto">
                  <table className="w-full min-w-[960px]">
                    <thead className="sticky top-0 z-[1]">
                      <tr>
                        <th className="wf-th w-10">
                          <input
                            type="checkbox"
                            aria-label="Select all shown"
                            className="accent-accent"
                            checked={ie.length > 0 && ie.every((g) => g.selected)}
                            onChange={(g) => {
                              const L = new Set(ie.map((J) => J.id))
                              f((J) =>
                                J.map((he) =>
                                  L.has(he.id) ? { ...he, selected: g.target.checked } : he,
                                ),
                              )
                            }}
                          />
                        </th>
                        {[
                          'Employee name',
                          'Employee ID',
                          'Email',
                          'Mobile',
                          'Coverage tier',
                          '# Dependants',
                          'Contact status',
                        ].map((g) => (
                          <th key={g} className="wf-th">
                            {g}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ie.map((g) => {
                        const L = defaultEmailSubject(g)
                        return (
                          <tr key={g.id} className={g.selected ? '' : 'text-muted'}>
                            <td className="wf-td">
                              <input
                                type="checkbox"
                                aria-label={`Select ${g.name}`}
                                className="accent-accent"
                                checked={g.selected}
                                onChange={(J) => B(g.id, { selected: J.target.checked })}
                              />
                            </td>
                            <td className="wf-td font-medium">{g.name}</td>
                            <td className="wf-td">{g.id}</td>
                            <td className="wf-td">
                              <input
                                aria-label={`Email for ${g.name}`}
                                data-missing={!g.email || !channelOptions(g.email)}
                                value={g.email}
                                onChange={(J) => B(g.id, { email: J.target.value })}
                                placeholder="Add email"
                                className={`wf-input h-8 min-w-[220px] ${g.email && !channelOptions(g.email) ? 'wf-input-error' : g.email ? '' : 'border-dashed'}`}
                              />
                            </td>
                            <td className="wf-td">
                              <input
                                aria-label={`Mobile for ${g.name}`}
                                value={g.mobile}
                                onChange={(J) => B(g.id, { mobile: J.target.value })}
                                placeholder="+971 5X XXX XXXX"
                                className={`wf-input h-8 min-w-[150px] ${g.mobile ? '' : 'border-dashed'}`}
                              />
                            </td>
                            <td className="wf-td whitespace-nowrap">{g.tier}</td>
                            <td className="wf-td num">{g.dependants}</td>
                            <td className="wf-td">
                              {L === 'Valid' ? (
                                <Badge tone="neutral">{'Valid'}</Badge>
                              ) : (
                                <Badge tone="danger">{L}</Badge>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                      {ie.length === 0 && (
                        <tr>
                          <td colSpan={8} className="p-8 text-center text-muted">
                            {'No members match.'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}
          {d === 1 && (
            <div className="grid gap-6 2xl:grid-cols-2">
              <Card title="Form">
                <div className="space-y-4">
                  <div className="flex items-end gap-2">
                    <SelectField
                      label="MAF template"
                      className="flex-1"
                      placeholder={null}
                      value={x.template}
                      onChange={(g) =>
                        N({
                          ...x,
                          template: g.target.value,
                          sections:
                            g.target.value === 'short'
                              ? { ...x.sections, prior: false }
                              : x.sections,
                        })
                      }
                      options={mafGroups.map((g) => ({
                        value: g.id,
                        label: `${g.name} (about ${g.minutes} min)`,
                      }))}
                    />
                    <Button variant="ghost" icon={EyeIcon} onClick={() => S(true)}>
                      {'Preview'}
                    </Button>
                  </div>
                  <fieldset>
                    <legend className="wf-label">{'Sections to include'}</legend>
                    <div className="space-y-3">
                      {mafSections.map((g) => (
                        <div key={g.id} className="flex items-center justify-between gap-4">
                          <Toggle
                            label={g.label}
                            checked={x.sections[g.id]}
                            onChange={(L) =>
                              !g.locked && N({ ...x, sections: { ...x.sections, [g.id]: L } })
                            }
                          />
                          <span className="text-caption text-muted">
                            {g.locked ? 'Required' : (g.note ?? '')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </fieldset>
                  <SelectField
                    label="Language"
                    placeholder={null}
                    value={x.language}
                    onChange={(g) => N({ ...x, language: g.target.value })}
                    options={['English', 'Arabic', 'English + Arabic']}
                  />
                </div>
              </Card>
              <Card title="Delivery">
                <div className="space-y-4">
                  <RadioCards
                    label="Delivery channel"
                    compact
                    value={x.channel}
                    onChange={(g) => N({ ...x, channel: g })}
                    options={[
                      {
                        value: 'Email',
                        icon: MailIcon,
                        title: 'Email',
                        description: 'Link sent to each member',
                      },
                      {
                        value: 'SMS',
                        icon: MessageSquareIcon,
                        title: 'SMS',
                        description: 'Short message with the link',
                      },
                      {
                        value: 'Both',
                        icon: SendIcon,
                        title: 'Email + SMS',
                        description: 'Best reach',
                      },
                      {
                        value: 'Broker fills on behalf',
                        icon: PenLineIcon,
                        title: 'Broker fills on behalf',
                        description: 'Nothing is sent',
                      },
                    ]}
                  />
                  {x.channel === 'Broker fills on behalf' && (
                    <Alert type="info">
                      {
                        'Nothing is sent to members. Forms appear in the tracker for you to fill in with each employee.'
                      }
                    </Alert>
                  )}
                  {U > 0 && x.channel !== 'Broker fills on behalf' && (
                    <Alert type="warning">
                      {U}
                      {' selected members can’t be reached by '}
                      {x.channel.toLowerCase()}
                      {'. They’ll stay “Not sent”.'}
                    </Alert>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextInput
                      type="date"
                      label="Due date"
                      required
                      value={toIsoDate(x.dueDate)}
                      error={Q.due}
                      onChange={(g) => N({ ...x, dueDate: fromIsoDate(g.target.value) })}
                      help={`Policy starts ${formatDate(o.startDate)}`}
                    />
                    <TextInput
                      label="Sender name"
                      required
                      value={x.sender}
                      error={Q.sender}
                      onChange={(g) => N({ ...x, sender: g.target.value })}
                    />
                  </div>
                  <div className="rounded border border-line p-3">
                    <Toggle
                      label="Automatic reminders"
                      checked={x.reminders.on}
                      onChange={(g) => N({ ...x, reminders: { ...x.reminders, on: g } })}
                    />
                    {x.reminders.on && (
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <SelectField
                          label="Every"
                          placeholder={null}
                          value={String(x.reminders.every)}
                          onChange={(g) =>
                            N({
                              ...x,
                              reminders: { ...x.reminders, every: Number(g.target.value) },
                            })
                          }
                          options={[2, 3, 5, 7].map((g) => ({
                            value: String(g),
                            label: `${g} days`,
                          }))}
                        />
                        <SelectField
                          label="Maximum"
                          placeholder={null}
                          value={String(x.reminders.max)}
                          onChange={(g) =>
                            N({ ...x, reminders: { ...x.reminders, max: Number(g.target.value) } })
                          }
                          options={[1, 2, 3, 5].map((g) => ({
                            value: String(g),
                            label: `${g} reminder${g > 1 ? 's' : ''}`,
                          }))}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </Card>
              {x.channel !== 'Broker fills on behalf' && (
                <Card
                  title="Messages"
                  className="2xl:col-span-2"
                  subtitle="Placeholders: {Member Name}, {Company}, {Due Date}, {Link}, {Sender}"
                >
                  <div className="grid gap-6 2xl:grid-cols-2">
                    {$ && (
                      <div className="space-y-3">
                        <TextInput
                          label="Email subject"
                          value={x.subject}
                          onChange={(g) => N({ ...x, subject: g.target.value })}
                        />
                        <TextArea
                          label="Email message"
                          rows={10}
                          value={x.emailBody}
                          error={Q.email}
                          onChange={(g) => N({ ...x, emailBody: g.target.value })}
                        />
                        <AiSuggestion
                          area="maf"
                          compact
                          title="Friendlier email draft"
                          acceptLabel="Use this draft"
                          auditText="Used AI-drafted MAF email"
                          quoteId={o.id}
                          why="Shorter sentences, says why the form matters (cover start date), and reassures members about privacy. Uses the same placeholders."
                          data={['Company name', 'Policy start date', 'Template length']}
                          onAccept={() =>
                            N({
                              ...x,
                              subject: `${o.company}: your health cover form (10 minutes)`,
                              emailBody: `Hi {Member Name},

Your new medical cover with ${o.company} starts on ${formatDate(o.startDate)}. To set it up, the insurer needs a short health form from you by {Due Date}.

• Takes about 10 minutes
• Covers you and your family on one form
• Your answers go only to the insurer

Start your form: {Link}

Questions? Reply to this email.

{Sender}`,
                            })
                          }
                        >
                          {
                            'Leads with the cover start date and lists what to expect in three bullets.'
                          }
                        </AiSuggestion>
                      </div>
                    )}
                    {I && (
                      <div>
                        <TextArea
                          label="SMS message"
                          rows={4}
                          value={x.smsBody}
                          error={Q.sms}
                          onChange={(g) => N({ ...x, smsBody: g.target.value })}
                          help={`${defaultEmailBody(x.smsBody, z).length} characters after placeholders (160 = 1 SMS)`}
                        />
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          )}
          {d === 2 && (
            <div className="grid gap-6 xl:grid-cols-2">
              <Card title="Summary">
                <dl className="grid grid-cols-2 gap-4">
                  {[
                    [
                      'Members',
                      `${te.length} employees (${te.reduce((g, L) => g + L.dependants, 0)} dependants)`,
                    ],
                    ['Channel', x.channel],
                    ['Template', mafGroups.find((g) => g.id === x.template)?.name],
                    ['Language', x.language],
                    [
                      'Due date',
                      `${formatDate(x.dueDate)} (${daysBetween(today(), x.dueDate)} days)`,
                    ],
                    [
                      'Reminders',
                      x.reminders.on
                        ? `Every ${x.reminders.every} days, up to ${x.reminders.max}`
                        : 'Off',
                    ],
                    [
                      'Sections',
                      mafSections
                        .filter((g) => x.sections[g.id])
                        .map((g) => g.label)
                        .join(', '),
                    ],
                    ['Can’t be reached', U ? `${U} members` : 'None'],
                  ].map(([g, L]) => (
                    <div key={g}>
                      <dt className="text-caption text-muted">{g}</dt>
                      <dd className="font-medium">{L}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
              <div className="space-y-6">
                {$ && x.channel !== 'Broker fills on behalf' && (
                  <section aria-label="Email preview" className="wf-card overflow-hidden">
                    <div className="border-b border-line bg-wf-50 px-4 py-2 text-caption">
                      <p>
                        <span className="text-muted">{'From:'}</span> {x.sender}
                      </p>
                      <p>
                        <span className="text-muted">{'To:'}</span>{' '}
                        {((q = te[0]) == null ? undefined : q.email) || '—'}
                      </p>
                      <p>
                        <span className="text-muted">{'Subject:'}</span> {x.subject}
                      </p>
                    </div>
                    <p className="whitespace-pre-line p-4">{defaultEmailBody(x.emailBody, z)}</p>
                  </section>
                )}
                {I && (
                  <section
                    aria-label="SMS preview"
                    className="mx-auto w-64 rounded-[28px] border-[6px] border-ink bg-white p-3"
                  >
                    <p className="mb-2 text-center text-caption text-muted">{'SMS preview'}</p>
                    <p className="rounded-[16px] rounded-es-[4px] bg-primary-soft p-3 text-caption text-ink">
                      {defaultEmailBody(x.smsBody, z)}
                    </p>
                  </section>
                )}
              </div>
            </div>
          )}
          <WizardFooter
            onBack={d > 0 ? () => u(d - 1) : () => c(`/quotes/${o.id}`)}
            backLabel={d > 0 ? t('Back') : 'Cancel'}
            stepName={t(sendSteps[d])}
            onContinue={d < 2 ? de : T}
            continueLabel={d < 2 ? t('Continue') : `Send MAF to ${te.length}`}
          />
        </div>
        <QuoteSummary
          title={t('Your MAF so far')}
          cover={{ icon: BuildingComplexIcon, label: 'Forms for', value: o.company }}
          premium={{
            label: 'Members selected',
            value: `${te.length} of ${m.length}`,
            note: `${te.reduce((g, L) => g + L.dependants, 0)} dependants covered on the same forms.`,
          }}
          rows={[
            { icon: SendIcon, label: 'Channel', value: d > 0 ? x.channel : '' },
            {
              icon: FileTextIcon,
              label: 'Template',
              value: d > 0 ? mafGroups.find((g) => g.id === x.template)?.name : '',
            },
            {
              icon: CalendarDaysIcon,
              label: 'Due date',
              value: d > 0 ? formatDate(x.dueDate) : '',
            },
            {
              icon: BellRingIcon,
              label: 'Reminders',
              value:
                d > 0
                  ? x.reminders.on
                    ? `Every ${x.reminders.every} days, max ${x.reminders.max}`
                    : 'Off'
                  : '',
            },
            { icon: LanguagesIcon, label: 'Language', value: d > 0 ? x.language : '' },
            { icon: UsersIcon, label: 'Can’t be reached', value: d > 0 ? String(U) : '' },
          ]}
        />
      </div>
      <ConfirmDialog
        open={R.state === 'blocked'}
        onClose={() => {
          var g
          return (g = R.reset) == null ? undefined : g.call(R)
        }}
        danger
        confirmLabel="Leave without sending"
        title="Leave Send MAF?"
        body="Your member selection and message settings haven’t been sent and will be lost."
        onConfirm={() => {
          var g
          return (g = R.proceed) == null ? undefined : g.call(R)
        }}
      />
      <Dialog
        open={A}
        onClose={() => S(false)}
        title={`${mafGroups.find((g) => g.id === x.template)?.name} · preview`}
      >
        <SectionsPreview sections={x.sections} />
      </Dialog>
    </div>
  )
}
