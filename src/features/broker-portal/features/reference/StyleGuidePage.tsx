import {
  Disclosure,
  EntryCard,
  Eyebrow,
  FileUpload,
  MetricTile,
  OptionCard,
  PageHeading,
  QuoteSummary,
  StepIndicator,
  WizardFooter,
  WizardHeading,
} from '../../components/ui/PageLayout'
import { useToast } from '../../components/ui/ToastProvider'
import * as React from 'react'
import { BrokerBrand, LanguageToggle } from '../../components/layout/BrokerLayout'
import { Button } from '../../components/ui/Button'
import {
  ArrowUpRightIcon,
  BanknoteIcon,
  BellIcon,
  BuildingComplexIcon,
  CalendarDaysIcon,
  CloseIcon,
  DownloadIcon,
  FileTextIcon,
  LayersIcon,
  MailIcon,
  MessageSquareIcon,
  PenLineIcon,
  PercentIcon,
  PlusIcon,
  SendIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
  UsersIcon,
  WalletIcon,
} from '../../components/icons'
import {
  Checkbox,
  CheckboxGroup,
  DateInput,
  PasswordInput,
  SearchInput,
  SearchSelect,
  SegmentedControl,
  SelectField,
  TextArea,
  TextInput,
  Toggle,
} from '../../components/ui/Fields'
import { industries, mafStatuses } from '../../data/planCatalog'
import { quoteStatuses } from '../../data/demoQuotes'
import {
  Alert,
  Badge,
  EmptyState,
  ErrorState,
  LoadingTable,
  QuoteStatusBadge,
} from '../../components/ui/Feedback'
import { Pagination, ProgressSteps, Tabs } from '../../components/ui/Navigation'
import { ConfirmDialog, Dialog, DropdownMenu } from '../../components/ui/Overlay'
import {
  AiBadge,
  AiEmpty,
  AiError,
  AiLoading,
  AiPill,
  AiResult,
  AiSuggestion,
} from '../../components/ai/AiFeedback'
import { IconTile, Illustration } from '../../components/ui/Illustration'
const colorTokens = [
  ['--primary', '#08675F', 'Buttons, active states, links, focus ring'],
  ['--primary-hover', '#07564F', 'Primary hover'],
  ['--primary-soft', '#E6F4EE', 'Selected cards, icon tiles, AI tint, chips'],
  ['--ink', '#103B36', 'Headings'],
  ['--body', '#244A43', 'Body text'],
  ['--muted', '#526B65', 'Secondary and helper text'],
  ['--eyebrow', '#4E7666', 'Small uppercase labels'],
  ['--canvas', '#F6FAF8', 'Page background'],
  ['--surface', '#FFFFFF', 'Cards, header, panels'],
  ['--border', '#D7E5DF', 'Card borders, dividers, secondary buttons'],
  ['--border-subtle', '#E7EFEA', 'Large surface borders, table rows'],
  ['--control-border', '#76958B', 'Inputs, option cards'],
  ['--gold', '#E7C88C', 'Sparing highlight (Recommended)'],
  ['--success', '#16704A', 'Positive status text'],
  ['--warning', '#8A5B12', 'Warning text'],
  ['--error', '#B42318', 'Errors'],
  ['--error-surface', '#FFF1EF', 'Error helper background'],
]
const typographyTokens = [
  '#08675F',
  '#07564F',
  '#103B36',
  '#244A43',
  '#526B65',
  '#4E7666',
  '#16704A',
  '#8A5B12',
  '#B42318',
  '#76958B',
]
function GuideSection({
  id,
  eyebrow,
  title,
  children,
  desc,
}: React.PropsWithChildren<{
  id: string
  eyebrow: string
  title: string
  desc?: string
}>) {
  return (
    <section id={id} className="scroll-mt-28" aria-labelledby={`${id}-h`}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={`${id}-h`} className="mt-1">
        {title}
      </h2>
      {desc && <p className="mt-1 text-muted">{desc}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}
const GuideLabel = ({ children }: React.PropsWithChildren) => (
  <p className="mb-2 text-[12px] font-semibold text-muted">{children}</p>
)
export function StyleGuidePage() {
  const e = useToast()
  const [t, r] = React.useState('Email')
  const [a, s] = React.useState('a')
  const [i, l] = React.useState('')
  const [c, o] = React.useState(true)
  const [d, u] = React.useState(['Low cost'])
  const [m, f] = React.useState('%')
  const [v, b] = React.useState(2)
  const [h, C] = React.useState(false)
  const [y, p] = React.useState(false)
  const x = [
    ['tokens', 'Tokens'],
    ['type', 'Typography'],
    ['header', 'Header'],
    ['buttons', 'Buttons'],
    ['inputs', 'Inputs'],
    ['options', 'Option cards'],
    ['choice', 'Choice cards'],
    ['steps', 'Step card & footer'],
    ['summary', 'Summary sidebar'],
    ['pills', 'Pills'],
    ['tables', 'Tables'],
    ['upload', 'Upload'],
    ['nav', 'Navigation'],
    ['ai', 'AI'],
    ['feedback', 'Feedback & states'],
    ['art', 'Illustrations'],
  ]
  return (
    <div>
      <PageHeading
        eyebrow="Design system"
        title="InsureAI Health style guide"
        subtitle="Tokens and every component in each state: default, hover, selected, disabled, error and loading."
      />
      <nav
        aria-label="Style guide sections"
        className="sticky top-[76px] z-10 -mx-4 mb-8 flex gap-2 overflow-x-auto border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8"
      >
        {x.map(([N, A]) => (
          <a
            key={N}
            href={`#${N}`}
            onClick={(S) => {
              var k
              S.preventDefault()
              if (!((k = document.getElementById(N)) == null)) {
                k.scrollIntoView({ behavior: 'smooth' })
              }
            }}
            className="shrink-0 rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink hover:border-primary hover:text-primary"
          >
            {A}
          </a>
        ))}
      </nav>
      <div className="space-y-16">
        <GuideSection
          id="tokens"
          eyebrow="01"
          title="Colour tokens"
          desc="Use only these colours. Text tokens pass WCAG AA on white and canvas."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {colorTokens.map(([N, A, S]) => (
              <div key={N} className="wf-card flex items-center gap-3 p-3">
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded border border-line text-[11px] font-bold"
                  style={{
                    background: A,
                    color: typographyTokens.includes(A) ? '#fff' : '#103B36',
                  }}
                >
                  {'Aa'}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[12px] font-semibold text-ink">{N}</p>
                  <p className="font-mono text-[12px] text-muted">{A}</p>
                  <p className="text-[12px] text-muted">{S}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="wf-card p-5">
              <Eyebrow>{'Radius'}</Eyebrow>
              <div className="mt-3 flex items-end gap-4">
                <div className="h-16 w-16 rounded-lg border border-control bg-primary-soft" />
                <div className="h-12 w-16 rounded border border-control bg-primary-soft" />
                <div className="h-8 w-16 rounded-full border border-control bg-primary-soft" />
              </div>
              <p className="mt-2 text-caption text-muted">
                {'Cards 20px · controls 12px · pills 999px'}
              </p>
            </div>
            <div className="wf-card p-5">
              <Eyebrow>{'Shadow'}</Eyebrow>
              <div className="mt-3 flex gap-4">
                <div className="h-16 w-24 rounded-lg bg-white shadow-card" />
                <div className="flex h-[45px] w-24 items-center justify-center rounded bg-primary text-[12px] font-semibold text-white shadow-btn">
                  {'Button'}
                </div>
              </div>
              <p className="mt-2 text-caption text-muted">
                {'Card 0 12px 36px ink/6% · button 0 3px 7px primary/9%'}
              </p>
            </div>
            <div className="wf-card p-5">
              <Eyebrow>{'Layout'}</Eyebrow>
              <p className="mt-3 text-body">
                {
                  'Header 76px · content max 1200px · sidebar 300px · 8px spacing · desktop 1440, tablet 768, member form 375.'
                }
              </p>
            </div>
          </div>
        </GuideSection>
        <GuideSection
          id="type"
          eyebrow="02"
          title="Typography"
          desc="Manrope for headings, Inter for UI and body, Noto Sans Arabic for Arabic."
        >
          <div className="wf-card space-y-5 p-6">
            <div>
              <GuideLabel>{'Hero · Manrope 56/800, −3px'}</GuideLabel>
              <p className="font-display text-[40px] font-extrabold leading-tight tracking-[-2px] text-ink md:text-hero">
                {'Group health quotes,'}
                <br />
                <span className="text-primary/60">{'done in minutes.'}</span>
              </p>
            </div>
            <div>
              <GuideLabel>{'Page title · Manrope 36/800, −1px'}</GuideLabel>
              <h1>{'Create quote'}</h1>
            </div>
            <div>
              <GuideLabel>{'Section / question heading · Manrope 22/750, −0.8px'}</GuideLabel>
              <h2>{'Who should we cover?'}</h2>
            </div>
            <div>
              <GuideLabel>{'Card heading · Manrope 17/700'}</GuideLabel>
              <h3>{'Quote pipeline'}</h3>
            </div>
            <div>
              <GuideLabel>{'Eyebrow · Inter 11/700, uppercase, 2px tracking'}</GuideLabel>
              <Eyebrow>{'Question 1 of 4'}</Eyebrow>
            </div>
            <div>
              <GuideLabel>{'Body · Inter 14–16'}</GuideLabel>
              <p className="text-[16px]">
                {
                  'Upload a census, compare TPA plans by category and price with Basmah fee and VAT.'
                }
              </p>
              <p>{'Body 14px for dense UI like tables and forms.'}</p>
            </div>
            <div>
              <GuideLabel>{'Label 13/600 · helper 13 muted'}</GuideLabel>
              <p className="wf-label">{'Trade licence number'}</p>
              <p className="text-caption text-muted">
                {'Used to find existing quotes for this client'}
              </p>
            </div>
            <div dir="rtl" lang="ar" className="font-arabic">
              <GuideLabel>{'Arabic · Noto Sans Arabic (RTL)'}</GuideLabel>
              <p className="text-[22px] font-bold text-ink">{'عرض أسعار التأمين الصحي الجماعي'}</p>
              <p className="text-muted">
                {'ارفع بيانات الأعضاء وقارن الخطط واحصل على السعر خلال دقائق.'}
              </p>
            </div>
          </div>
        </GuideSection>
        <GuideSection
          id="header"
          eyebrow="03"
          title="Header"
          desc="White, 76px, bottom border. Logo left, tabs (active = primary text + underline), then Create quote, language switch, notifications and avatar. No side navigation. Wizards hide the tabs and show Exit."
        >
          <div className="space-y-4">
            <div className="overflow-hidden rounded-lg border border-line-subtle shadow-card">
              <div className="flex h-header items-stretch gap-4 border-b border-line bg-white px-6">
                <div className="flex items-center">
                  <BrokerBrand to={null} />
                </div>
                <nav aria-label="Example tabs" className="ms-4 flex items-stretch gap-1">
                  {['Dashboard', 'Quotes', 'Clients', 'Documents'].map((N, A) => (
                    <span
                      key={N}
                      className={`relative flex items-center px-3 text-[14px] font-semibold ${A === 1 ? 'text-primary after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-full after:bg-primary' : A === 2 ? 'text-primary' : 'text-wf-700'}`}
                    >
                      {N}
                      {A === 2 && <span className="sr-only">{' (hover)'}</span>}
                    </span>
                  ))}
                </nav>
                <div className="ms-auto flex items-center gap-3">
                  <Button icon={PlusIcon}>{'Create quote'}</Button>
                  <LanguageToggle />
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line">
                    <BellIcon className="h-5 w-5 text-ink" aria-hidden />
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-line font-display text-[13px] font-extrabold text-primary">
                    {'MA'}
                  </span>
                </div>
              </div>
              <div className="bg-canvas p-6">
                <PageHeading
                  eyebrow="Pipeline"
                  title="Page intro block"
                  subtitle="Eyebrow, large Manrope heading and one muted line."
                />
              </div>
            </div>
            <p className="text-caption text-muted">
              {'Tabs: Quotes = active, Clients = hover, others default.'}
            </p>
            <div className="overflow-hidden rounded-lg border border-line-subtle shadow-card">
              <div className="flex h-header items-center gap-4 border-b border-line bg-white px-6">
                <BrokerBrand to={null} />
                <span className="ms-auto text-[13px] font-semibold text-muted">
                  {'Create quote'}
                </span>
                <LanguageToggle />
                <Button variant="secondary" icon={CloseIcon}>
                  {'Exit'}
                </Button>
              </div>
            </div>
            <p className="text-caption text-muted">
              {'Wizard header: tabs hidden, Exit asks before discarding unsaved changes.'}
            </p>
          </div>
        </GuideSection>
        <GuideSection
          id="buttons"
          eyebrow="04"
          title="Buttons"
          desc="45px tall, 12px radius, 13/600."
        >
          <div className="wf-card overflow-x-auto p-6">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr>
                  {['Variant', 'Default', 'Hover', 'Disabled', 'Loading'].map((N) => (
                    <th key={N} className="pb-3 text-start text-[12px] font-semibold text-muted">
                      {N}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-2 font-semibold text-ink">{'Primary'}</td>
                  <td>
                    <Button iconRight={undefined}>{'Continue'}</Button>
                  </td>
                  <td>
                    <Button className="!bg-primary-hover">{'Continue'}</Button>
                  </td>
                  <td>
                    <Button disabled>{'Continue'}</Button>
                  </td>
                  <td>
                    <Button loading>{'Saving'}</Button>
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold text-ink">{'Secondary'}</td>
                  <td>
                    <Button variant="secondary">{'Back'}</Button>
                  </td>
                  <td>
                    <Button variant="secondary" className="!border-control !bg-canvas">
                      {'Back'}
                    </Button>
                  </td>
                  <td>
                    <Button variant="secondary" disabled>
                      {'Back'}
                    </Button>
                  </td>
                  <td>
                    <Button variant="secondary" loading>
                      {'Back'}
                    </Button>
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold text-ink">{'Ghost'}</td>
                  <td>
                    <Button variant="ghost">{'Save as draft'}</Button>
                  </td>
                  <td>
                    <Button variant="ghost" className="!bg-primary-soft">
                      {'Save as draft'}
                    </Button>
                  </td>
                  <td>
                    <Button variant="ghost" disabled>
                      {'Save as draft'}
                    </Button>
                  </td>
                  <td>
                    <Button variant="ghost" loading>
                      {'Saving'}
                    </Button>
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold text-ink">{'Danger'}</td>
                  <td>
                    <Button variant="danger">{'Withdraw'}</Button>
                  </td>
                  <td>
                    <Button variant="danger" className="!bg-danger-50">
                      {'Withdraw'}
                    </Button>
                  </td>
                  <td>
                    <Button variant="danger" disabled>
                      {'Withdraw'}
                    </Button>
                  </td>
                  <td>
                    <Button variant="danger" loading>
                      {'Withdraw'}
                    </Button>
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold text-ink">{'Pill / link'}</td>
                  <td>
                    <span className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-4 text-[13px] font-semibold">
                      {'How it works '}
                      <ArrowUpRightIcon className="h-4 w-4 text-primary" />
                    </span>
                  </td>
                  <td>
                    <Button variant="link">{'View all'}</Button>
                  </td>
                  <td>
                    <Button size="sm" icon={PlusIcon}>
                      {'Small'}
                    </Button>
                  </td>
                  <td>
                    <Button size="lg">{'Large'}</Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </GuideSection>
        <GuideSection
          id="inputs"
          eyebrow="05"
          title="Inputs"
          desc="48px tall, 12px radius, control border; focus ring 2px primary; error border with error-surface helper."
        >
          <div className="wf-card grid gap-5 p-6 md:grid-cols-3">
            <TextInput label="Default" placeholder="Company name" help="Helper text in muted" />
            <div>
              <p className="wf-label">{'Focus'}</p>
              <input
                className="wf-input border-primary ring-2 ring-primary"
                defaultValue="Blue Ocean Maritime"
                aria-label="Focus example"
              />
            </div>
            <TextInput label="Filled" defaultValue="DED-1127845" />
            <TextInput label="Disabled" value="Locked after pricing" disabled readOnly />
            <TextInput label="Error" required error="Trade licence number is required" />
            <PasswordInput label="Password" />
            <SelectField label="Select" options={['Dubai', 'Abu Dhabi', 'Northern Emirates']} />
            <DateInput label="Date picker" />
            <SearchSelect label="Searchable select" options={industries} value={i} onChange={l} />
            <div>
              <p className="wf-label">{'Search'}</p>
              <SearchInput value="" onChange={() => {}} placeholder="Search quotes" />
            </div>
            <TextArea label="Textarea" rows={2} placeholder="Notes to underwriter" />
            <div className="space-y-3">
              <p className="wf-label">{'Checkbox, toggle, segmented'}</p>
              <Checkbox label="Remember me" checked onChange={() => {}} />
              <Toggle label="Automatic reminders" checked={c} onChange={o} />
              <SegmentedControl label="Unit" value={m} onChange={f} options={['%', 'AED']} />
            </div>
            <div className="md:col-span-3">
              <CheckboxGroup
                label="Chips"
                options={['Low cost', 'Broad network', 'Low co-pays']}
                value={d}
                onChange={u}
              />
            </div>
          </div>
        </GuideSection>
        <GuideSection
          id="options"
          eyebrow="06"
          title="Selectable option cards"
          desc="Radio-as-card: control border, line icon tile, bold title, muted line. Selected adds primary border, soft fill and check."
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div>
              <GuideLabel>{'Default'}</GuideLabel>
              <OptionCard
                icon={MailIcon}
                title="Email"
                description="Link sent to each member"
                selected={false}
                onSelect={() => {}}
              />
            </div>
            <div>
              <GuideLabel>{'Hover'}</GuideLabel>
              <div className={'[&>button]:border-primary [&>button]:bg-canvas'}>
                <OptionCard
                  icon={MessageSquareIcon}
                  title="SMS"
                  description="Short message with the link"
                  selected={false}
                  onSelect={() => {}}
                />
              </div>
            </div>
            <div>
              <GuideLabel>{'Selected'}</GuideLabel>
              <OptionCard
                icon={SendIcon}
                title="Email + SMS"
                description="Best reach"
                selected
                onSelect={() => {}}
              />
            </div>
            <div>
              <GuideLabel>{'Disabled'}</GuideLabel>
              <OptionCard
                icon={PenLineIcon}
                title="Broker fills on behalf"
                description="Not available for this quote"
                disabled
                onSelect={() => {}}
              />
            </div>
            <div>
              <GuideLabel>{'Error'}</GuideLabel>
              <OptionCard
                icon={PercentIcon}
                title="Percentage"
                description="Choose one to continue"
                error
                selected={false}
                onSelect={() => {}}
              />
            </div>
            <div className="md:col-span-2 xl:col-span-3">
              <GuideLabel>{'Interactive group'}</GuideLabel>
              <div className="grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ['Email', MailIcon],
                    ['SMS', MessageSquareIcon],
                    ['Both', SendIcon],
                  ] as const
                ).map(([N, A]) => (
                  <OptionCard
                    key={N}
                    icon={A}
                    title={N}
                    description="Delivery channel"
                    selected={t === N}
                    onSelect={() => r(N)}
                  />
                ))}
              </div>
            </div>
          </div>
        </GuideSection>
        <GuideSection
          id="choice"
          eyebrow="07"
          title="Large choice cards"
          desc="Entry points: line illustration, title, description, divider and an action row."
        >
          <div className="grid gap-6 md:grid-cols-3">
            <EntryCard
              illustration="building"
              title="Enter company manually"
              description="Start from a blank form."
              onClick={() => {}}
            />
            <EntryCard
              illustration="ids"
              title="Import from existing client"
              description="Reuse licence, industry and contact."
              action="Choose client"
              onClick={() => {}}
              selected
            />
            <EntryCard
              illustration="upload"
              title="Upload census"
              description=".xlsx or .csv up to 5 MB."
              action="Upload"
              onClick={() => {}}
            />
          </div>
        </GuideSection>
        <GuideSection
          id="steps"
          eyebrow="08"
          title="Step card and footer action bar"
          desc="Eyebrow with segmented progress dashes; separate footer card with Back, current step and Continue."
        >
          <div className="space-y-4">
            <WizardHeading
              eyebrow="Question 1 of 4"
              total={4}
              current={0}
              title="Who should we cover?"
              helper="Choose the group that best matches the company."
            />
            <div className="wf-card p-5">
              <GuideLabel>{'Dashes: step 3 of 5 (done, current, upcoming)'}</GuideLabel>
              <StepIndicator total={5} current={2} />
            </div>
            <WizardFooter
              sticky={false}
              onBack={() => {}}
              stepName="Census"
              note="Auto-saved · just now"
              extra={<Button variant="ghost">{'Save as draft'}</Button>}
              onContinue={() => {}}
            />
            <WizardFooter
              sticky={false}
              onBack={() => {}}
              stepName="Census (blocked)"
              onContinue={() => {}}
              continueDisabled
            />
          </div>
        </GuideSection>
        <GuideSection
          id="summary"
          eyebrow="09"
          title="Summary sidebar"
          desc="“Your quote so far”: 300px, cover block on primary-soft, premium range that fills in, and icon rows."
        >
          <div className="grid gap-6 md:grid-cols-2 lg:max-w-[640px]">
            <div>
              <GuideLabel>{'Empty'}</GuideLabel>
              <QuoteSummary
                title="Your quote so far"
                cover={{ icon: BuildingComplexIcon, label: 'Cover for', value: '' }}
                premium={{
                  label: 'Premium range (annual)',
                  value: '',
                  note: 'Fills in once you add a census and choose plans.',
                }}
                rows={[
                  { icon: UsersIcon, label: 'Employees', value: '' },
                  { icon: CalendarDaysIcon, label: 'Effective date', value: '' },
                  { icon: ShieldCheckIcon, label: 'Plans', value: '' },
                ]}
              />
            </div>
            <div>
              <GuideLabel>{'Filled'}</GuideLabel>
              <QuoteSummary
                title="Your quote so far"
                cover={{
                  icon: BuildingComplexIcon,
                  label: 'Cover for',
                  value: 'Blue Ocean Maritime LLC',
                }}
                premium={{
                  label: 'Premium range (annual)',
                  value: 'AED 245,000 – 270,000',
                  note: 'Estimate AED 257,543 incl. Basmah fee and 5% VAT.',
                }}
                rows={[
                  { icon: UsersIcon, label: 'Employees', value: '14 (25 lives)' },
                  { icon: CalendarDaysIcon, label: 'Effective date', value: '15/01/2027' },
                  { icon: LayersIcon, label: 'Categories', value: '2' },
                  { icon: StethoscopeIcon, label: 'TPA', value: 'Nextcare' },
                  { icon: WalletIcon, label: 'Est. monthly', value: 'AED 21,462' },
                ]}
              />
            </div>
          </div>
        </GuideSection>
        <GuideSection
          id="pills"
          eyebrow="10"
          title="Status pills"
          desc="Tint background with darker text."
        >
          <div className="wf-card space-y-4 p-6">
            <div>
              <GuideLabel>{'Quote statuses'}</GuideLabel>
              <div className="flex flex-wrap gap-2">
                {Object.keys(quoteStatuses).map((N) => (
                  <QuoteStatusBadge key={N} status={N} />
                ))}
              </div>
            </div>
            <div>
              <GuideLabel>{'MAF statuses'}</GuideLabel>
              <div className="flex flex-wrap gap-2">
                {Object.entries(mafStatuses).map(([N, A]) => (
                  <Badge key={N} tone={A.tone}>
                    {A.label}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <GuideLabel>{'Tones'}</GuideLabel>
              <div className="flex flex-wrap gap-2">
                <Badge tone="success">{'Success'}</Badge>
                <Badge tone="warning">{'Warning'}</Badge>
                <Badge tone="danger">{'Error'}</Badge>
                <Badge tone="info">{'Primary'}</Badge>
                <Badge>{'Neutral'}</Badge>
                <Badge tone="gold">{'Recommended'}</Badge>
              </div>
            </div>
          </div>
        </GuideSection>
        <GuideSection
          id="tables"
          eyebrow="11"
          title="Tables"
          desc="Canvas header row with 12/600 muted labels, subtle dividers, 56px rows."
        >
          <div className="wf-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr>
                    <th className="wf-th">{'Quote ID'}</th>
                    <th className="wf-th">{'Company'}</th>
                    <th className="wf-th text-end">{'Premium'}</th>
                    <th className="wf-th">{'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="hover:bg-canvas">
                    <td className="wf-td font-mono text-caption">{'OR-SME-DS2-1226-182-000003'}</td>
                    <td className="wf-td font-semibold text-ink">{'Blue Ocean Maritime LLC'}</td>
                    <td className="wf-td num">{'AED 257,543'}</td>
                    <td className="wf-td">
                      <QuoteStatusBadge status="under_review" />
                    </td>
                  </tr>
                  <tr className="bg-primary-soft">
                    <td className="wf-td font-mono text-caption">{'OR-SME-DS2-1126-182-000002'}</td>
                    <td className="wf-td font-semibold text-ink">{'Selected row'}</td>
                    <td className="wf-td num">{'AED 812,450'}</td>
                    <td className="wf-td">
                      <QuoteStatusBadge status="maf_in_progress" />
                    </td>
                  </tr>
                  <tr>
                    <td className="wf-td font-mono text-caption">{'OR-SME-DS2-1126-182-000004'}</td>
                    <td className="wf-td font-semibold text-ink">
                      {'Oasis Gourmet Restaurants LLC'}
                    </td>
                    <td className="wf-td num">{'AED 141,320'}</td>
                    <td className="wf-td">
                      <QuoteStatusBadge status="declined" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <Pagination
              page={v}
              pageCount={3}
              onPage={b}
              pageSize={10}
              onPageSize={() => {}}
              total={27}
            />
          </div>
          <div className="wf-card mt-4">
            <GuideLabel>
              <span className="block px-4 pt-4">{'Loading'}</span>
            </GuideLabel>
            <LoadingTable rows={3} cols={4} />
          </div>
        </GuideSection>
        <GuideSection
          id="upload"
          eyebrow="12"
          title="Upload zone"
          desc="Dashed 1.5px control border, 20px radius, mint icon tile."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <GuideLabel>{'Default'}</GuideLabel>
              <FileUpload onFile={() => {}} />
            </div>
            <div>
              <GuideLabel>{'Error'}</GuideLabel>
              <FileUpload
                onFile={() => {}}
                error="“census.pdf” is not a supported file. Use .xlsx, .csv."
              />
            </div>
            <div>
              <GuideLabel>{'Uploading'}</GuideLabel>
              <FileUpload
                file={{ name: 'Census.xlsx', size: 38200 }}
                status="uploading"
                progress={60}
              />
            </div>
            <div>
              <GuideLabel>{'Done'}</GuideLabel>
              <FileUpload file={{ name: 'Census.xlsx', size: 38200 }} status="done" />
            </div>
          </div>
        </GuideSection>
        <GuideSection id="nav" eyebrow="13" title="Navigation">
          <div className="wf-card space-y-6 p-6">
            <Tabs
              label="Example tabs"
              value={a}
              onChange={s}
              tabs={[
                { id: 'a', label: 'All', count: 15 },
                { id: 'b', label: 'Draft', count: 2 },
                { id: 'c', label: 'With error', error: true },
              ]}
            />
            <ProgressSteps
              steps={[
                { label: 'Completed', state: 'complete' },
                { label: 'Error', state: 'error' },
                { label: 'Current', state: 'current' },
                { label: 'Upcoming', state: 'upcoming' },
              ]}
            />
            <div className="flex flex-wrap items-center gap-4">
              <MetricTile icon={UsersIcon} label="Total quotes" value="15" />
              <MetricTile icon={FileTextIcon} label="Selected KPI" value="2" active />
              <DropdownMenu
                label="Actions"
                items={[
                  { label: 'View' },
                  { label: 'Duplicate' },
                  { divider: true, key: 'd' },
                  { label: 'Archive', danger: true },
                ]}
              />
            </div>
            <Disclosure title="Accordion">
              <p>{'Content inside an accordion.'}</p>
            </Disclosure>
          </div>
        </GuideSection>
        <GuideSection
          id="ai"
          eyebrow="14"
          title="AI components"
          desc="Primary-soft background, primary/20 border, sparkle in primary, eyebrow “AI SUGGESTION” / “AI SUMMARY”, text-button actions, and the caption “AI-generated. Review before use.”"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <AiSuggestion
                title="Industry: Medical Providers"
                confidence={0.92}
                acceptLabel="Use this industry"
                onAccept={() => {}}
                onEdit={() => e('Edit opens the field', 'info')}
                why="The company name contains “clinic”."
                data={['Company name']}
                auditText="Style guide demo"
              />
              <AiSuggestion
                compact
                title="Save about AED 1,240/month"
                acceptLabel="Apply and recalculate"
                onAccept={() => {}}
                why="Only the deductible changed."
                data={['Census', 'Rating factors']}
                auditText="Style guide demo"
              >
                {'Change Category A deductible to 20% max AED 100.'}
              </AiSuggestion>
              <div className="flex flex-wrap items-center gap-2">
                <AiPill>{'No activity for 14 days'}</AiPill>
                <AiPill>{'AI pick'}</AiPill>
                <AiBadge>{'AI suggestion'}</AiBadge>
              </div>
              <div className="ai-shell space-y-3 p-4">
                <GuideLabel>{'Generating'}</GuideLabel>
                <AiLoading />
                <GuideLabel>{'Not enough data'}</GuideLabel>
                <AiEmpty />
                <GuideLabel>{'Error'}</GuideLabel>
                <AiError onRetry={() => e('Retrying…', 'info')} />
              </div>
              <AiResult
                title="Quote summary"
                generate={(N) => [
                  'Blue Ocean Maritime LLC: 25 lives, AED 257,543 a year.',
                  N % 2
                    ? 'Underwriting asked for 2 MAFs (members over 60).'
                    : 'Two members over 60 need MAFs before approval.',
                ]}
                copyText={(N) =>
                  N.join(`
`)
                }
                render={(N) => (
                  <ul className="list-disc space-y-1 ps-5">
                    {N.map((A) => (
                      <li key={A}>{A}</li>
                    ))}
                  </ul>
                )}
              />
            </div>
            <div className="space-y-4">
              <GuideLabel>{'Where AI appears'}</GuideLabel>
              <ul className="list-disc space-y-1 ps-5 text-body">
                <li>{'Census: column mapping, error fixes, workforce summary'}</li>
                <li>{'Plans: Recommended badge with reason, comparison summary'}</li>
                <li>{'Pricing: contribution splits, cheaper alternatives'}</li>
                <li>{'Review: quote summary and missing-items checklist'}</li>
                <li>{'Quote detail: status summary, message summary, client email draft'}</li>
                <li>
                  {
                    'MAF: who to remind, reminder drafts, census mismatches, disclosure summary (underwriters and brokers only)'
                  }
                </li>
              </ul>
              <p className="text-caption text-muted">
                {'Never on the Dashboard. AI never sends, submits, prices or decides on its own.'}
              </p>
            </div>
          </div>
        </GuideSection>
        <GuideSection id="feedback" eyebrow="15" title="Feedback and states">
          <div className="space-y-4">
            <Alert type="info" title="Info">
              {'Neutral guidance.'}
            </Alert>
            <Alert type="success" title="Success">
              {'MAF sent to 30 members.'}
            </Alert>
            <Alert type="warning" title="Warning">
              {'2 members have no email.'}
            </Alert>
            <Alert type="error" title="Error">
              {'3 rows must be fixed before you can continue.'}
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => e('Draft saved')}>
                {'Success toast'}
              </Button>
              <Button
                variant="secondary"
                onClick={() => e('Upload failed: file is over 5 MB', 'error')}
              >
                {'Error toast'}
              </Button>
              <Button variant="secondary" onClick={() => C(true)}>
                {'Open modal'}
              </Button>
              <Button variant="danger" onClick={() => p(true)}>
                {'Destructive confirm'}
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="wf-card">
                <LoadingTable rows={4} cols={3} />
              </div>
              <div className="wf-card">
                <EmptyState
                  title="No quotes yet"
                  body="Create your first quote."
                  action={<Button icon={PlusIcon}>{'Create quote'}</Button>}
                />
              </div>
              <div className="wf-card">
                <ErrorState onRetry={() => e('Retrying…', 'info')} />
              </div>
            </div>
          </div>
        </GuideSection>
        <GuideSection
          id="art"
          eyebrow="16"
          title="Illustrations and icon tiles"
          desc="Flat line art in teal and mint with a small gold accent. Icons: Lucide outline, 18–20px."
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
            {[
              'form',
              'ids',
              'upload',
              'keyboard',
              'building',
              'people',
              'envelope',
              'chart',
              'empty',
              'shield',
            ].map((N) => (
              <div key={N} className="wf-card flex flex-col items-center p-4">
                <Illustration name={N} className="h-24 w-28" />
                <p className="mt-2 text-caption text-muted">{N}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {[
              UsersIcon,
              BuildingComplexIcon,
              CalendarDaysIcon,
              ShieldCheckIcon,
              MailIcon,
              DownloadIcon,
              BanknoteIcon,
            ].map((N, A) => (
              <IconTile key={A} icon={N} />
            ))}
          </div>
        </GuideSection>
      </div>
      <Dialog
        open={h}
        onClose={() => C(false)}
        title="Modal title"
        footer={
          <>
            <Button variant="secondary" onClick={() => C(false)}>
              {'Cancel'}
            </Button>
            <Button onClick={() => C(false)}>{'Confirm'}</Button>
          </>
        }
      >
        <p>{'Focus is trapped and Escape closes it.'}</p>
      </Dialog>
      <ConfirmDialog
        open={y}
        onClose={() => p(false)}
        onConfirm={() => p(false)}
        danger
        title="Archive quote?"
        body="This hides the quote from lists."
        confirmLabel="Archive"
      />
    </div>
  )
}
