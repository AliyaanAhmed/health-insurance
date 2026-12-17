import type { BrokerIconProps } from '../icons'

type IconComponent = React.ComponentType<BrokerIconProps>
type SummaryItem = { label: string; value?: React.ReactNode; icon: IconComponent }
import { IconTile, Illustration } from './Illustration'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  CloudUploadIcon,
  FileSpreadsheetIcon,
  InfoIcon,
} from '../icons'
import { Button } from './Button'
import * as React from 'react'
export const Eyebrow = ({
  children,
  className = '',
}: {
  children?: React.ReactNode
  className?: string
}) => <p className={`eyebrow ${className}`}>{children}</p>
export function PageHeading({
  eyebrow,
  title,
  subtitle,
  actions,
  breadcrumbs,
}: {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  subtitle?: React.ReactNode
  actions?: React.ReactNode
  breadcrumbs?: React.ReactNode
}) {
  return (
    <div className="mb-8">
      {breadcrumbs}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <Eyebrow className="mb-2">{eyebrow}</Eyebrow>}
          <h1>{title}</h1>
          {subtitle && <p className="mt-2 text-[15px] text-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}
export function StepIndicator({
  total,
  current,
  done = [],
  labels = [],
  onJump,
}: {
  total: number
  current: number
  done?: number[]
  labels?: string[]
  onJump?: (index: number) => void
}) {
  return (
    <ol className="flex items-center gap-1.5" aria-label={`Step ${current + 1} of ${total}`}>
      {Array.from({ length: total }).map((_, l) => {
        const c = l === current
        const o = done.includes(l) || l < current
        const d = `block h-1.5 rounded-full transition-all ${c ? 'w-8 bg-primary' : o ? 'w-5 bg-primary/40' : 'w-5 bg-line'}`
        return (
          <li key={l}>
            {onJump && o && !c ? (
              <button
                type="button"
                aria-label={`Go to ${labels[l] ?? `step ${l + 1}`}`}
                onClick={() => onJump(l)}
                className="flex h-5 items-center"
              >
                <span className={d} />
              </button>
            ) : (
              <span className="flex h-5 items-center" aria-current={c ? 'step' : undefined}>
                <span className={d} />
                <span className="sr-only">
                  {labels[l] ?? `Step ${l + 1}`}
                  {c ? ' (current)' : o ? ' (done)' : ''}
                </span>
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
export function WizardHeading({
  eyebrow,
  total,
  current,
  labels,
  done,
  onJump,
  title,
  helper,
  error,
}: Parameters<typeof StepIndicator>[0] & {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  helper?: React.ReactNode
  error?: boolean
}) {
  return (
    <div className="wf-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Eyebrow>{eyebrow}</Eyebrow>
        <StepIndicator
          total={total}
          current={current}
          labels={labels}
          done={done}
          onJump={onJump}
        />
      </div>
      <h2 className="mt-3">{title}</h2>
      {helper && <p className="mt-1 text-[15px] text-muted">{helper}</p>}
      {error && <span className="sr-only">{'has errors'}</span>}
    </div>
  )
}
export function OptionCard({
  icon,
  title,
  description,
  selected,
  onSelect,
  disabled,
  error,
  name,
  role = 'radio',
  compact,
}: {
  icon?: IconComponent
  title: React.ReactNode
  description?: React.ReactNode
  selected?: boolean
  onSelect: () => void
  disabled?: boolean
  error?: boolean
  name?: string
  role?: React.AriaRole
  compact?: boolean
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      name={name}
      onClick={onSelect}
      className={`relative flex w-full items-start gap-3 rounded border bg-white text-start transition ${compact ? 'p-3' : 'p-4'}
        ${selected ? 'border-primary bg-white ring-1 ring-primary' : error ? 'border-danger' : 'border-control hover:border-primary hover:bg-canvas'}
        disabled:cursor-not-allowed disabled:border-line disabled:bg-canvas disabled:opacity-70`}
    >
      {icon && <IconTile icon={icon} size="sm" />}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{title}</span>
        {description && <span className="mt-0.5 block text-caption text-muted">{description}</span>}
      </span>
      <span
        aria-hidden
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${selected ? 'border-primary bg-primary text-white' : 'border-control bg-white'}`}
      >
        {selected && <CheckIcon className="h-3 w-3" strokeWidth={3} />}
      </span>
    </button>
  )
}
export function RadioCards({
  label,
  options,
  value,
  onChange,
  columns = 2,
  compact,
}: {
  label?: string
  options: (Omit<Parameters<typeof OptionCard>[0], 'onSelect'> & { value: string })[]
  value?: string
  onChange: (value: string) => void
  columns?: number
  compact?: boolean
}) {
  return (
    <fieldset>
      {label && <legend className="wf-label">{label}</legend>}
      <div
        role="radiogroup"
        aria-label={label}
        className={`grid gap-3 ${columns === 4 ? 'sm:grid-cols-2 xl:grid-cols-4' : columns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}
      >
        {options.map((l) => (
          <OptionCard
            key={l.value}
            compact={compact}
            icon={l.icon}
            title={l.title}
            description={l.description}
            selected={value === l.value}
            disabled={l.disabled}
            onSelect={() => onChange(l.value)}
          />
        ))}
      </div>
    </fieldset>
  )
}
export function EntryCard({
  illustration,
  title,
  description,
  action = 'Start filling',
  onClick,
  selected,
}: {
  illustration?: string
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  onClick: () => void
  selected?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group flex h-full w-full flex-col rounded-lg border bg-white text-start shadow-card transition hover:border-primary ${selected ? 'border-primary ring-1 ring-primary' : 'border-line-subtle'}`}
    >
      <span className="flex justify-center rounded-t-lg bg-canvas px-6 pt-6">
        <Illustration name={illustration} className="h-28 w-32" />
      </span>
      <span className="flex-1 px-6 pb-4 pt-5">
        <span className="block font-display text-[19px] font-bold tracking-[-0.4px] text-ink">
          {title}
        </span>
        <span className="mt-1 block text-caption text-muted">{description}</span>
      </span>
      <span className="flex items-center justify-between border-t border-line-subtle px-6 py-4 text-[13px] font-semibold text-primary">
        {action}{' '}
        <ArrowRightIcon
          className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
          aria-hidden
        />
      </span>
    </button>
  )
}
export function WizardFooter({
  onBack,
  backLabel = 'Back',
  stepName,
  children,
  onContinue,
  continueLabel = 'Continue',
  continueDisabled,
  continueTitle,
  sticky = true,
  extra,
  note,
}: {
  onBack?: () => void
  backLabel?: string
  stepName?: React.ReactNode
  children?: React.ReactNode
  onContinue?: () => void
  continueLabel?: string
  continueDisabled?: boolean
  continueTitle?: string
  sticky?: boolean
  extra?: React.ReactNode
  note?: React.ReactNode
}) {
  return (
    <div
      className={`${sticky ? 'sticky bottom-4 z-10' : ''} mt-6 flex flex-wrap items-center gap-3 rounded-lg border border-line-subtle bg-white p-3 shadow-card`}
    >
      {onBack ? (
        <Button variant="secondary" icon={ArrowLeftIcon} onClick={onBack}>
          {backLabel}
        </Button>
      ) : (
        <span className="w-[1px]" />
      )}
      {extra}
      <span className="mx-auto hidden flex-col items-center text-center sm:flex">
        <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
          <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
          {stepName}
        </span>
        {note && (
          <span className="text-[12px] text-muted" aria-live="polite">
            {note}
          </span>
        )}
      </span>
      {children}
      {onContinue && (
        <Button
          className="min-w-[160px]"
          iconRight={ArrowRightIcon}
          onClick={onContinue}
          disabled={continueDisabled}
          title={continueTitle}
        >
          {continueLabel}
        </Button>
      )}
    </div>
  )
}
export function QuoteSummary({
  title,
  cover,
  premium,
  rows,
  live = false,
  sticky = true,
  headingIcon: HeadingIcon,
}: {
  title: string
  live?: boolean
  sticky?: boolean
  headingIcon?: IconComponent
  cover: SummaryItem
  premium?: Omit<SummaryItem, 'icon'> & { note?: React.ReactNode }
  rows: SummaryItem[]
}) {
  return (
    <aside className={sticky ? 'lg:sticky lg:top-[100px] lg:self-start' : undefined} aria-label={title}>
      <div className="wf-card overflow-hidden">
        <h2 className="px-5 pb-3 pt-5 text-h3">
          {HeadingIcon && <span className="quote-summary-heading-icon"><HeadingIcon aria-hidden /></span>}
          {title}
          {live && <span className="census-live-indicator">Live</span>}
        </h2>
        <div className="mx-4 flex items-center gap-3 rounded bg-primary-soft p-3">
          <IconTile icon={cover.icon} className="bg-white" />
          <div className="min-w-0">
            <p className="eyebrow">{cover.label}</p>
            <p className="truncate font-semibold text-ink">{cover.value || '—'}</p>
          </div>
        </div>
        {premium && (
          <div className="mx-4 mt-3 rounded border border-line-subtle p-3">
            <p className="text-caption text-muted">{premium.label}</p>
            <p
              className={`font-display text-[20px] font-extrabold leading-7 tracking-[-0.6px] ${premium.value ? 'text-ink' : 'text-line'}`}
            >
              {premium.value || 'AED — — —'}
            </p>
            {premium.note && (
              <p className="mt-1 flex items-start gap-1 text-caption text-muted">
                <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                {premium.note}
              </p>
            )}
          </div>
        )}
        <dl className="mt-2 divide-y divide-line-subtle px-5 pb-3">
          {rows.map((s) => (
            <div key={s.label} className="flex items-start gap-3 py-3">
              <s.icon
                className="mt-0.5 h-[18px] w-[18px] shrink-0 text-primary"
                strokeWidth={1.75}
                aria-hidden
              />
              <dt className="flex-1 text-caption text-muted">{s.label}</dt>
              <dd
                className={`max-w-[55%] text-end text-caption font-semibold ${s.value ? 'text-ink' : 'text-line'}`}
              >
                {s.value || '—'}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  )
}
export function Card({
  title,
  actions,
  children,
  className = '',
  bodyClass = 'p-6',
  subtitle,
  eyebrow,
}: {
  title?: React.ReactNode
  actions?: React.ReactNode
  children?: React.ReactNode
  className?: string
  bodyClass?: string
  subtitle?: React.ReactNode
  eyebrow?: React.ReactNode
}) {
  return (
    <section
      className={`wf-card ${className}`}
      aria-label={typeof title == 'string' ? title : undefined}
    >
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line-subtle px-6 py-5">
          <div>
            {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
            {title && <h3>{title}</h3>}
            {subtitle && <p className="mt-0.5 text-caption text-muted">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  )
}
export function MetricTile({
  label,
  value,
  hint,
  onClick,
  active,
  icon,
}: Omit<SummaryItem, 'icon'> & {
  hint?: React.ReactNode
  onClick?: () => void
  active?: boolean
  icon?: IconComponent
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`wf-card flex items-start gap-4 p-5 text-start transition hover:border-control ${active ? 'border-primary ring-1 ring-primary' : ''}`}
    >
      {icon && <IconTile icon={icon} />}
      <span className="min-w-0">
        <span className="block font-display text-[30px] font-extrabold leading-9 tracking-[-1px] text-ink">
          {value}
        </span>
        <span className="block text-caption text-muted">{label}</span>
        {hint && <span className="block text-caption text-muted">{hint}</span>}
      </span>
    </button>
  )
}
export function DetailItem({ label, value }: Omit<SummaryItem, 'icon'>) {
  return (
    <div>
      <dt className="text-caption text-muted">{label}</dt>
      <dd className="text-body font-semibold text-ink">{value ?? '—'}</dd>
    </div>
  )
}
export function Disclosure({
  title,
  children,
  defaultOpen = false,
  action,
}: {
  title: React.ReactNode
  children?: React.ReactNode
  defaultOpen?: boolean
  action?: React.ReactNode
}) {
  const [s, i] = React.useState(defaultOpen)
  return (
    <section className="wf-card">
      <div className="flex items-center justify-between px-6 py-4">
        <button
          type="button"
          aria-expanded={s}
          onClick={() => i((l) => !l)}
          className="flex flex-1 items-center gap-2 text-start"
        >
          <ChevronDownIcon
            className={`h-4 w-4 text-primary transition-transform ${s ? '' : '-rotate-90 rtl:rotate-90'}`}
            aria-hidden
          />
          <h3>{title}</h3>
        </button>
        {action}
      </div>
      {s && <div className="border-t border-line-subtle px-6 py-5">{children}</div>}
    </section>
  )
}
export function FileUpload({
  accept = '.xlsx,.csv',
  maxMb = 5,
  onFile,
  file,
  progress = 0,
  status = 'idle',
  error,
  onRemove,
  hint,
  uploadedLabel = 'Uploaded',
  fileActions,
}: {
  accept?: string
  maxMb?: number
  onFile?: (file: File | null, error?: string) => void
  file?: { name: string; size?: number } | null
  progress?: number
  status?: 'idle' | 'uploading' | 'done' | 'error'
  error?: string
  onRemove?: () => void
  hint?: React.ReactNode
  uploadedLabel?: string
  fileActions?: React.ReactNode
}) {
  const [d, u] = React.useState(false)
  const m = (f?: File) => {
    if (!f) return
    const v = `.${f.name.split('.').pop()?.toLowerCase() ?? ''}`
    if (!accept.split(',').includes(v))
      return onFile == null
        ? undefined
        : onFile(null, `“${f.name}” is not a supported file. Use ${accept.replaceAll(',', ', ')}.`)
    if (f.size > maxMb * 1024 * 1024)
      return onFile == null ? undefined : onFile(null, `File is larger than ${maxMb} MB.`)
    if (!(onFile == null)) {
      onFile(f)
    }
  }
  return file ? (
    <div
      className={`rounded-lg border p-4 ${status === 'error' ? 'border-danger' : 'border-line'} bg-white`}
    >
      <div className="flex items-center gap-3">
        <IconTile icon={FileSpreadsheetIcon} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-medium">{file.name}</p>
            {status === 'done' && <span className="rounded-pill bg-primary-soft px-2 py-1 text-caption text-primary">{uploadedLabel}</span>}
          </div>
          <p className="text-caption text-muted">
            {file.size ? `${Math.max(1, Math.round(file.size / 1024))} KB` : ''}
            {file.size && status !== 'done' && status !== 'idle' ? ' · ' : ''}
            {status === 'uploading'
              ? `Uploading ${progress}%`
              : status === 'done'
                ? ''
                : status === 'error'
                  ? 'Upload failed'
                  : ''}
          </p>
        </div>
        {fileActions}
        <label className="cursor-pointer rounded-pill bg-primary-soft px-3 py-1 text-caption font-medium text-primary hover:underline">
          {'Replace file'}
          <input
            type="file"
            accept={accept}
            className="sr-only"
            onChange={(f) => m(f.target.files?.[0])}
          />
        </label>
        <button
          type="button"
          aria-label="Remove file"
          onClick={onRemove}
          className="rounded p-1 hover:bg-primary-soft"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>
      {status === 'uploading' && (
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-primary-soft"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      {error && (
        <p className="mt-2 text-caption text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  ) : (
    <div>
      <label
        onDragOver={(f) => {
          f.preventDefault()
          u(true)
        }}
        onDragLeave={() => u(false)}
        onDrop={(f) => {
          f.preventDefault()
          u(false)
          m(f.dataTransfer.files[0])
        }}
        style={{ borderWidth: '1.5px' }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-dashed px-6 py-10 text-center focus-within:ring-2 focus-within:ring-primary ${d ? 'border-primary bg-primary-soft' : error ? 'border-danger bg-white' : 'border-control bg-white hover:bg-canvas'}`}
      >
        <IconTile icon={CloudUploadIcon} size="lg" className="mb-3" />
        <span className="font-semibold text-ink">
          {'Drag & drop or '}
          <span className="text-primary underline underline-offset-2">{'browse'}</span>
        </span>
        <span className="mt-1 text-caption text-muted">
          {hint || `Accepted: ${accept.replaceAll(',', ', ')} · Max ${maxMb} MB`}
        </span>
        <input
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(f) => m(f.target.files?.[0])}
        />
      </label>
      {error && (
        <p className="mt-2 text-caption text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
export function BarChart({
  data,
  format = (a) => a,
  accentKey,
}: {
  data: { label: string; value: number }[]
  format?: (value: number) => React.ReactNode
  accentKey?: string
}) {
  const a = Math.max(1, ...data.map((s) => s.value))
  return (
    <ul className="space-y-2">
      {data.map((s) => (
        <li
          key={s.label}
          className="grid grid-cols-[120px_minmax(0,1fr)_64px] items-center gap-3 text-caption"
        >
          <span className="truncate text-wf-700">{s.label}</span>
          <span className="h-3 rounded-full bg-primary-soft">
            <span
              className={`block h-3 rounded-full ${s.label === accentKey ? 'bg-gold' : 'bg-primary'}`}
              style={{ width: `${(s.value / a) * 100}%` }}
            />
          </span>
          <span className="num text-wf-700">{format(s.value)}</span>
        </li>
      ))}
    </ul>
  )
}
