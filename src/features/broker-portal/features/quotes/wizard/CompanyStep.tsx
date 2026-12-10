import { addDays, addYears, fromIsoDate, toIsoDate, today } from '../../../lib/formatters'
import { Alert } from '../../../components/ui/Feedback'
import { Card, OptionCard } from '../../../components/ui/PageLayout'
import { IconTile } from '../../../components/ui/Illustration'
import { SearchSelect, TextInput, Toggle } from '../../../components/ui/Fields'
import { emirates, industries, tpaOptions } from '../../../data/planCatalog'
import type { ChangeEvent } from 'react'
import type { QuoteAddress, QuoteContact, QuoteDraft, QuoteStepProps } from '../../../model/types'
import { DatePicker } from '../../../components/shared/DatePicker/DatePicker'
import {
  BuildingComplexIcon,
  BadgeCheckIcon,
  ClipboardListIcon,
  FaceSlightlySmilingIcon,
  FileTextIcon,
  GlassesIcon,
  GlobeIcon,
  HeartPulseIcon,
  LayersIcon,
  MailIcon,
  MapIcon,
  PercentIcon,
  PhoneIcon,
  ShieldCheckIcon,
  UserIcon,
  UsersIcon,
  UmbrellaIcon,
} from '../../../components/icons'
const validContactEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
const validContactPhone = (e: string) =>
  /^\+?971[\s-]?\d{1,2}[\s-]?\d{3}[\s-]?\d{4}$/.test(e.replace(/\s+/g, ' ').trim()) ||
  /^0\d{8,9}$/.test(e.replace(/\s/g, ''))
export function companyErrors(e: QuoteDraft) {
  const t: Record<string, string> = {}
  if (!e.company.trim()) {
    t.company = 'Company name is required'
  }
  if (!e.tradeLicence.trim()) {
    t.tradeLicence = 'Trade licence number is required'
  }
  if (!e.industry) {
    t.industry = 'Choose an industry'
  }
  if (!e.regEmirate) {
    t.regEmirate = 'Choose the emirate of registration'
  }
  if (!e.contact.name.trim()) {
    t.contactName = 'Contact name is required'
  }
  if (e.contact.email.trim()) {
    if (!validContactEmail(e.contact.email)) {
      t.contactEmail = 'Enter a valid email, e.g. hr@company.ae'
    }
  } else {
    t.contactEmail = 'Contact email is required'
  }
  if (e.contact.phone.trim()) {
    if (!validContactPhone(e.contact.phone)) {
      t.contactPhone = 'Use a UAE number, e.g. +971 50 123 4567'
    }
  } else {
    t.contactPhone = 'Mobile number is required'
  }
  if (e.startDate) {
    if (e.startDate < today()) {
      t.startDate = 'Start date can’t be in the past'
    }
  } else {
    t.startDate = 'Policy start date is required'
  }
  if (e.endDate) {
    if (e.startDate && e.endDate <= e.startDate) {
      t.endDate = 'End date must be after the start date'
    }
  } else {
    t.endDate = 'Policy end date is required'
  }
  if (!e.categoryCount) {
    t.categoryCount = 'Choose the number of categories'
  }
  if (e.commissionPct === '' || e.commissionPct < 0 || e.commissionPct > 100) {
    t.commissionPct = 'Enter a percentage between 0 and 100'
  }
  if (!e.totalEmployees || e.totalEmployees < 1) {
    t.totalEmployees = 'Enter the number of employees'
  }
  if (!e.eligibleEmployees || e.eligibleEmployees < 1) {
    t.eligibleEmployees = 'Enter the number of eligible employees'
  } else {
    if (e.totalEmployees && e.eligibleEmployees > e.totalEmployees) {
      t.eligibleEmployees = 'Can’t be more than total employees'
    }
  }
  if (e.previouslyInsured && !e.previousInsurer) {
    t.previousInsurer = 'Choose the previous insurer'
  }
  if (e.previouslyInsured && !e.previousPolicyEnd) {
    t.previousPolicyEnd = 'Enter the previous policy end date'
  }
  return t
}
export function CompanyStep({ draft, update, showErrors }: QuoteStepProps) {
  const a = showErrors ? companyErrors(draft) : {}
  type FieldEvent = ChangeEvent<HTMLInputElement>
  const s = (u: keyof QuoteDraft) => (m: FieldEvent) => update({ [u]: m.target.value })
  const i = (u: keyof QuoteAddress) => (m: FieldEvent) =>
    update({ address: { ...draft.address, [u]: m.target.value } })
  const l = (u: keyof QuoteContact) => (m: FieldEvent) =>
    update({ contact: { ...draft.contact, [u]: m.target.value } })
  const c = draft.newVersion
  const o = draft.lines ?? ['Medical']
  const d = (u: string) => update({ lines: o.includes(u) ? o.filter((m) => m !== u) : [...o, u] })
  return (
    <div className="space-y-6">
      {showErrors && Object.keys(a).length > 0 && (
        <Alert type="error" title={`${Object.keys(a).length} fields need attention`}>
          {'Fields marked in red are required or invalid.'}
        </Alert>
      )}
      <Card
        title={
          <span className="inline-flex items-center gap-2">
            <IconTile icon={BuildingComplexIcon} size="sm" />
            <span>Company details &amp; address</span>
          </span>
        }
        subtitle="As shown on the trade licence"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <TextInput
            label="Company name"
            required
            prefix={<BuildingComplexIcon className="h-4 w-4" aria-hidden />}
            value={draft.company}
            onChange={s('company')}
            error={a.company}
            placeholder="Blue Ocean Maritime LLC"
          />
          <TextInput
            label="Trade licence number"
            required
            prefix={<FileTextIcon className="h-4 w-4" aria-hidden />}
            value={draft.tradeLicence}
            onChange={s('tradeLicence')}
            error={a.tradeLicence}
            placeholder="DED-1127845"
            help="Used to find existing quotes for this client"
          />
          <SearchSelect
            label="Industry"
            required
            prefix={<ClipboardListIcon className="h-4 w-4" aria-hidden />}
            options={industries}
            placeholder="Select industry"
            value={draft.industry}
            onChange={(u) => update({ industry: u })}
            error={a.industry}
            help="A rating factor for some industries"
          />
          <SearchSelect
            label="Emirate of registration"
            required
            prefix={<MapIcon className="h-4 w-4" aria-hidden />}
            options={emirates}
            placeholder="Select emirate"
            value={draft.regEmirate}
            onChange={(value) => update({ regEmirate: value })}
            error={a.regEmirate}
          />
          <DatePicker
            label="Trade licence expiry"
            value={toIsoDate(draft.licenceExpiry)}
            onChange={(value) => update({ licenceExpiry: fromIsoDate(value) })}
          />
          <TextInput
            label="Website"
            prefix={<GlobeIcon className="h-4 w-4" aria-hidden />}
            value={draft.website}
            onChange={s('website')}
            placeholder="www.company.ae"
          />
        </div>
        <div className="mt-5 grid gap-4 border-t border-line-subtle pt-5 md:grid-cols-2">
          <TextInput
            label="Building and street"
            className="md:col-span-2"
            prefix={<BuildingComplexIcon className="h-4 w-4" aria-hidden />}
            value={draft.address.line}
            onChange={i('line')}
            placeholder="Office 1204, Bay Square 3"
          />
          <TextInput
            label="Area"
            prefix={<MapIcon className="h-4 w-4" aria-hidden />}
            value={draft.address.area}
            onChange={i('area')}
            placeholder="Business Bay"
          />
          <SearchSelect
            label="Emirate"
            prefix={<MapIcon className="h-4 w-4" aria-hidden />}
            options={[
              ...emirates.slice(0, 2),
              'Sharjah',
              'Ajman',
              'Ras Al Khaimah',
              'Fujairah',
              'Umm Al Quwain',
            ]}
            placeholder="Select emirate"
            value={draft.address.emirate}
            onChange={(value) => update({ address: { ...draft.address, emirate: value } })}
          />
          <TextInput
            label="P.O. Box"
            prefix={<MailIcon className="h-4 w-4" aria-hidden />}
            value={draft.address.poBox}
            onChange={i('poBox')}
            placeholder="123456"
          />
        </div>
      </Card>
      <Card
        title={
          <span className="inline-flex items-center gap-2">
            <IconTile icon={UserIcon} size="sm" />
            <span>Primary contact</span>
          </span>
        }
        subtitle="Receives the proposal and policy documents"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <TextInput
            label="Full name"
            required
            prefix={<UserIcon className="h-4 w-4" aria-hidden />}
            value={draft.contact.name}
            onChange={l('name')}
            error={a.contactName}
          />
          <TextInput
            label="Job title"
            prefix={<BadgeCheckIcon className="h-4 w-4" aria-hidden />}
            value={draft.contact.title}
            onChange={l('title')}
            placeholder="HR Manager"
          />
          <TextInput
            label="Email"
            required
            type="email"
            prefix={<MailIcon className="h-4 w-4" aria-hidden />}
            value={draft.contact.email}
            onChange={l('email')}
            error={a.contactEmail}
            placeholder="hr@company.ae"
          />
          <TextInput
            label="Mobile"
            required
            type="tel"
            prefix={<PhoneIcon className="h-4 w-4" aria-hidden />}
            value={draft.contact.phone}
            onChange={l('phone')}
            error={a.contactPhone}
            placeholder="+971 50 123 4567"
          />
        </div>
      </Card>
      <Card
        title={
          <span className="inline-flex items-center gap-2">
            <IconTile icon={ShieldCheckIcon} size="sm" />
            <span>Coverage details</span>
          </span>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <TextInput
            label="Total employees"
            required
            type="number"
            prefix={<UsersIcon className="h-4 w-4" aria-hidden />}
            min={1}
            value={draft.totalEmployees ?? ''}
            error={a.totalEmployees}
            onChange={(u) =>
              update({ totalEmployees: u.target.value === '' ? '' : Number(u.target.value) })
            }
            placeholder="e.g. 30"
          />
          <TextInput
            label="Eligible employees"
            required
            type="number"
            prefix={<UsersIcon className="h-4 w-4" aria-hidden />}
            min={1}
            value={draft.eligibleEmployees ?? ''}
            error={a.eligibleEmployees}
            onChange={(u) =>
              update({ eligibleEmployees: u.target.value === '' ? '' : Number(u.target.value) })
            }
            help="Employees who will be covered"
          />
          <fieldset className="md:col-span-2">
            <legend className="wf-label">{'Lines of coverage'}</legend>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {(
                [
                  ['Medical', HeartPulseIcon, 'Required for SME group cover', true],
                  ['Dental', FaceSlightlySmilingIcon, 'Added to each category’s plan'],
                  ['Optical', GlassesIcon, 'Frames, lenses and eye tests'],
                  ['Group life', UmbrellaIcon, 'Indicative only in this prototype'],
                ] as const
              ).map(([u, m, f, v]) => (
                <OptionCard
                  key={u}
                  role="checkbox"
                  compact
                  icon={m}
                  title={u}
                  description={f}
                  selected={o.includes(u)}
                  disabled={v}
                  onSelect={() => !v && d(u)}
                />
              ))}
            </div>
          </fieldset>
          <DatePicker
            label="Policy start date"
            required
            value={toIsoDate(draft.startDate)}
            error={a.startDate}
            min={toIsoDate(today())}
            onChange={(value) => {
              const m = fromIsoDate(value)
              update({ startDate: m, endDate: m ? addDays(addYears(m, 1), -1) : draft.endDate })
            }}
            help="End date fills in as start + 1 year − 1 day"
          />
          <DatePicker
            label="Policy end date"
            required
            value={toIsoDate(draft.endDate)}
            error={a.endDate}
            min={draft.startDate ? toIsoDate(addDays(draft.startDate, 1)) : undefined}
            onChange={(value) => update({ endDate: fromIsoDate(value) })}
          />
          <SearchSelect
            label="Number of categories"
            required
            disabled={c}
            prefix={<LayersIcon className="h-4 w-4" aria-hidden />}
            value={`${draft.categoryCount} (${'ABCDEF'.slice(0, draft.categoryCount).split('').join(', ')})`}
            error={a.categoryCount}
            help={
              c
                ? 'Locked on an existing quote: changing it needs a new quote'
                : 'Categories A–F let you give different plans to groups of staff'
            }
            onChange={(value) => update({ categoryCount: Number(value.split(' ')[0]) })}
            options={[1, 2, 3, 4, 5, 6].map((count) => `${count} (${'ABCDEF'.slice(0, count).split('').join(', ')})`)}
          />
          <TextInput
            label="Distributor commission %"
            required
            type="number"
            prefix={<PercentIcon className="h-4 w-4" aria-hidden />}
            min={0}
            max={100}
            value={draft.commissionPct}
            error={a.commissionPct}
            onChange={(u) =>
              update({ commissionPct: u.target.value === '' ? '' : Number(u.target.value) })
            }
            help="Pre-filled with your agency default. Applies to HSB members; LSB gets half."
          />
          <TextInput
            label="Sales agent"
            prefix={<UserIcon className="h-4 w-4" aria-hidden />}
            value={draft.salesAgent}
            onChange={s('salesAgent')}
            placeholder="Name or code"
          />
          <div className="md:col-span-2 rounded border border-line p-4">
            <Toggle
              label="Previously insured"
              checked={draft.previouslyInsured}
              onChange={(u) => update({ previouslyInsured: u })}
            />
            {draft.previouslyInsured && (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <SearchSelect
                  label="Previous insurer"
                  required
                  prefix={<ShieldCheckIcon className="h-4 w-4" aria-hidden />}
                  options={tpaOptions}
                  placeholder="Select insurer"
                  value={draft.previousInsurer}
                  onChange={(u) => update({ previousInsurer: u })}
                  error={a.previousInsurer}
                />
                <DatePicker
                  label="Previous policy end date"
                  required
                  value={toIsoDate(draft.previousPolicyEnd)}
                  error={a.previousPolicyEnd}
                  onChange={(value) => update({ previousPolicyEnd: fromIsoDate(value) })}
                />
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
