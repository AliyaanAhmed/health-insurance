import * as React from 'react'
import { CheckIcon, ChevronDownIcon, EyeIcon, EyeOffIcon, SearchIcon } from '../icons'

type FieldProps = {
  label?: React.ReactNode
  required?: boolean
  error?: React.ReactNode
  help?: React.ReactNode
  children?: React.ReactNode
  id?: string
  className?: string
}

type TextInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> &
  FieldProps & { prefix?: React.ReactNode }
type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> &
  FieldProps & {
    placeholder?: string | null
    options: (string | { value: string | number; label: React.ReactNode; disabled?: boolean })[]
  }
type BooleanFieldProps = {
  label?: React.ReactNode
  checked?: boolean
  onChange?: (checked: boolean) => void
  id?: string
}
type SearchSelectProps = FieldProps & {
  options: readonly string[]
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  prefix?: React.ReactNode
}

function Field({ label, required, error, help, children, id, className = '' }: FieldProps) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="wf-label">
          {label}
          {required && (
            <span className="ms-0.5 text-danger" aria-hidden>
              {'*'}
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p
          id={`${id}-err`}
          className="mt-1.5 rounded-[8px] bg-danger-50 px-2 py-1 text-caption font-medium text-danger"
          role="alert"
        >
          {error}
        </p>
      ) : help ? (
        <p id={`${id}-help`} className="mt-1.5 text-caption text-muted">
          {help}
        </p>
      ) : null}
    </div>
  )
}
function useFieldId(e?: string) {
  const t = React.useId()
  return e || t
}
export function TextInput({
  label,
  required,
  error,
  help,
  className,
  id,
  prefix,
  ...c
}: TextInputProps) {
  const o = useFieldId(id)
  return (
    <Field label={label} required={required} error={error} help={help} id={o} className={className}>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-muted">
            {prefix}
          </span>
        )}
        <input
          id={o}
          aria-invalid={!!error}
          aria-required={required || undefined}
          aria-describedby={error ? `${o}-err` : help ? `${o}-help` : undefined}
          data-filled={String(c.value ?? '').length > 0 ? 'true' : undefined}
          className={`wf-input ${prefix ? 'wf-input-prefix' : ''} ${error ? 'wf-input-error' : ''}`}
          {...c}
        />
      </div>
    </Field>
  )
}
export function PasswordInput({
  label = 'Password',
  error,
  id,
  ...a
}: Omit<TextInputProps, 'prefix'>) {
  const s = useFieldId(id)
  const [i, l] = React.useState(false)
  return (
    <Field label={label} required error={error} id={s}>
      <div className="relative">
        <input
          id={s}
          type={i ? 'text' : 'password'}
          aria-invalid={!!error}
          className={`wf-input pe-12 ${error ? 'wf-input-error' : ''}`}
          {...a}
        />
        <button
          type="button"
          onClick={() => l((c) => !c)}
          aria-label={i ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 end-0 flex w-10 items-center justify-center text-muted hover:text-wf-700"
        >
          {i ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
        </button>
      </div>
    </Field>
  )
}
export function SelectField({
  label,
  required,
  error,
  help,
  options,
  placeholder = 'Select',
  className,
  id,
  ...o
}: SelectFieldProps) {
  const d = useFieldId(id)
  return (
    <Field label={label} required={required} error={error} help={help} id={d} className={className}>
      <div className="relative">
        <select
          id={d}
          aria-invalid={!!error}
          data-filled={String(o.value ?? '').length > 0 ? 'true' : undefined}
          className={`wf-input appearance-none pe-11 ${error ? 'wf-input-error' : ''}`}
          {...o}
        >
          {placeholder != null && <option value="">{placeholder}</option>}
          {options.map((u) => {
            const m = typeof u == 'string' ? u : u.value
            const f = typeof u == 'string' ? u : u.label
            return (
              <option key={m} value={m} disabled={typeof u === 'string' ? undefined : u.disabled}>
                {f}
              </option>
            )
          })}
        </select>
        <ChevronDownIcon
          className="pointer-events-none absolute end-4 top-3 h-4 w-4 text-muted"
          aria-hidden
        />
      </div>
    </Field>
  )
}
export function DateInput(e: TextInputProps) {
  return <TextInput type="date" {...e} />
}
export function TextArea({
  label,
  required,
  error,
  help,
  className,
  id,
  rows = 4,
  ...c
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps) {
  const o = useFieldId(id)
  return (
    <Field label={label} required={required} error={error} help={help} id={o} className={className}>
      <textarea
        id={o}
        rows={rows}
        data-filled={String(c.value ?? '').length > 0 ? 'true' : undefined}
        className={`wf-input h-auto py-2 ${error ? 'wf-input-error' : ''}`}
        {...c}
      />
    </Field>
  )
}
export function Checkbox({
  label,
  checked,
  onChange,
  id,
  description,
  ...i
}: BooleanFieldProps &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
    description?: React.ReactNode
  }) {
  const l = useFieldId(id)
  return (
    <div className="flex items-start gap-2">
      <input
        id={l}
        type="checkbox"
        checked={!!checked}
        onChange={(c) => (onChange == null ? undefined : onChange(c.target.checked))}
        className="mt-0.5 h-[18px] w-[18px] shrink-0 rounded border-control"
        {...i}
      />
      {label && (
        <label htmlFor={l} className="text-body text-wf-700">
          {label}
          {description && <span className="block text-caption text-muted">{description}</span>}
        </label>
      )}
    </div>
  )
}
export function Toggle({
  label,
  checked,
  onChange,
  id,
}: BooleanFieldProps & { onChange: (checked: boolean) => void }) {
  const s = useFieldId(id)
  return (
    <div className="flex items-center gap-3">
      <button
        id={s}
        type="button"
        role="switch"
        aria-checked={!!checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-control'}`}
      >
        <span
          className={`absolute start-0 top-0.5 h-5 w-5 rounded-full bg-white shadow-btn transition-transform ${checked ? 'translate-x-[22px] rtl:-translate-x-[22px]' : 'translate-x-0.5 rtl:-translate-x-0.5'}`}
        />
      </button>
      {label && (
        <label htmlFor={s} className="text-body">
          {label}
        </label>
      )}
    </div>
  )
}
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value?: T
  onChange: (value: T) => void
  options: readonly T[]
  label?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 rounded border border-line bg-canvas p-1"
    >
      {options.map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={value === s}
          onClick={() => onChange(s)}
          className={`h-9 rounded-[10px] px-3 text-[13px] font-semibold ${value === s ? 'bg-white text-primary shadow-btn ring-1 ring-primary' : 'text-wf-700 hover:bg-white'}`}
        >
          {s}
        </button>
      ))}
    </div>
  )
}
export function CheckboxGroup<T extends string>({
  label,
  options,
  value = [],
  onChange,
}: {
  label?: React.ReactNode
  options: readonly T[]
  value?: readonly T[]
  onChange: (value: T[]) => void
}) {
  return (
    <fieldset>
      {label && <legend className="wf-label">{label}</legend>}
      <div className="flex flex-wrap gap-2">
        {options.map((s) => {
          const i = value.includes(s)
          return (
            <button
              key={s}
              type="button"
              aria-pressed={i}
              onClick={() => onChange(i ? value.filter((l) => l !== s) : [...value, s])}
              className={`inline-flex h-9 items-center gap-1 rounded-full border px-4 text-[13px] font-semibold ${i ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-white text-wf-700 hover:border-control'}`}
            >
              {i && <CheckIcon className="h-3 w-3" aria-hidden />} {s}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
export function SearchSelect({
  label,
  required,
  error,
  help,
  options,
  value,
  onChange,
  placeholder = 'Search…',
  disabled = false,
  prefix,
  id,
  className,
}: SearchSelectProps) {
  const u = useFieldId(id)
  const [m, f] = React.useState(false)
  const [v, b] = React.useState('')
  const [h, C] = React.useState(0)
  const y = React.useRef<HTMLDivElement>(null)
  const p = React.useMemo(
    () => options.filter((N) => N.toLowerCase().includes(v.toLowerCase())),
    [options, v],
  )
  React.useEffect(() => {
    const N = (A: MouseEvent) => {
      if (y.current && A.target instanceof Node && !y.current.contains(A.target)) {
        f(false)
      }
    }
    document.addEventListener('mousedown', N)
    return () => document.removeEventListener('mousedown', N)
  }, [])
  const x = (N: string) => {
    onChange(N)
    f(false)
    b('')
  }
  return (
    <Field label={label} required={required} error={error} help={help} id={u} className={className}>
      <div className="relative" ref={y}>
        <button
          id={u}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={m}
          aria-invalid={!!error}
          data-filled={value ? 'true' : undefined}
          disabled={disabled}
          onClick={() => f((N) => !N)}
          className={`wf-input flex items-center justify-between text-start disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-70 ${error ? 'wf-input-error' : ''}`}
        >
          <span className="flex min-w-0 items-center gap-2">
            {prefix && <span className="shrink-0 text-muted">{prefix}</span>}
            <span className={`truncate ${value ? '' : 'text-muted'}`}>{value || 'Select'}</span>
          </span>
          <ChevronDownIcon className="h-4 w-4 text-muted" aria-hidden />
        </button>
        {m && (
          <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-line bg-white shadow-lg">
            <div className="relative border-b border-line p-2">
              <SearchIcon className="absolute start-4 top-4 h-4 w-4 text-muted" aria-hidden />
              <input
                autoFocus
                aria-label={`Search ${label}`}
                value={v}
                placeholder={placeholder}
                className="wf-input h-8 ps-8"
                onChange={(N) => {
                  b(N.target.value)
                  C(0)
                }}
                onKeyDown={(N) => {
                  if (N.key === 'ArrowDown') {
                    N.preventDefault()
                    C((A) => Math.min(A + 1, p.length - 1))
                  }
                  if (N.key === 'ArrowUp') {
                    N.preventDefault()
                    C((A) => Math.max(A - 1, 0))
                  }
                  if (N.key === 'Enter' && p[h]) {
                    N.preventDefault()
                    x(p[h])
                  }
                  if (N.key === 'Escape') {
                    f(false)
                  }
                }}
              />
            </div>
            <ul role="listbox" className="max-h-56 overflow-auto py-1">
              {p.length === 0 && (
                <li className="px-3 py-2 text-caption text-muted">
                  {'No matches for “'}
                  {v}
                  {'”'}
                </li>
              )}
              {p.map((N, A) => (
                <li
                  key={N}
                  role="option"
                  aria-selected={N === value}
                  onMouseEnter={() => C(A)}
                  onMouseDown={() => x(N)}
                  className={`flex cursor-pointer items-center justify-between px-3 py-2 text-body ${A === h ? 'bg-wf-50' : ''}`}
                >
                  {N} {N === value && <CheckIcon className="h-4 w-4 text-primary" aria-hidden />}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Field>
  )
}
export function SearchInput({
  value,
  onChange,
  placeholder,
  label = 'Search',
  className = '',
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  className?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <SearchIcon
        className="pointer-events-none absolute start-4 top-4 h-4 w-4 text-muted"
        aria-hidden
      />
      <input
        type="search"
        aria-label={label}
        value={value}
        onChange={(i) => onChange(i.target.value)}
        placeholder={placeholder}
        className="wf-input h-11 ps-11"
      />
    </div>
  )
}
