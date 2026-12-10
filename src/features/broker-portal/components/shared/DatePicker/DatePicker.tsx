import { useEffect, useId, useRef, useState } from 'react'
import { CalendarDaysIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '../../icons'
import styles from './styles/date-picker.css?inline'

const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const fromIso = (value: string) => {
  const [year, month, day] = value.split('-').map(Number)
  return year && month && day ? new Date(year, month - 1, day) : null
}
const toIso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const sameDay = (left: Date, right: Date) =>
  left.getFullYear() === right.getFullYear() &&
  left.getMonth() === right.getMonth() &&
  left.getDate() === right.getDate()

export function DatePicker({
  label,
  value,
  onChange,
  required,
  error,
  help,
  min,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  error?: string
  help?: string
  min?: string
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const calendarId = useId()
  const selected = fromIso(value)
  const minimum = fromIso(min ?? '')
  const [month, setMonth] = useState(() => {
    const initial = selected ?? minimum ?? new Date()
    return new Date(initial.getFullYear(), initial.getMonth(), 1)
  })
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay()
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const today = new Date()

  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div className="broker-date-picker" ref={root}>
      <style>{styles}</style>
      <label className="wf-label" htmlFor={`${calendarId}-trigger`}>
        {label}{required && <span className="ms-0.5 text-danger" aria-hidden="true">*</span>}
      </label>
      <button
        id={`${calendarId}-trigger`}
        ref={trigger}
        type="button"
        className={`broker-date-trigger${error ? ' has-error' : ''}`}
        data-filled={selected ? 'true' : undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? calendarId : undefined}
        aria-invalid={!!error}
        onClick={() => {
          const initial = selected ?? minimum ?? new Date()
          setMonth(new Date(initial.getFullYear(), initial.getMonth(), 1))
          setOpen((current) => !current)
        }}
      >
        <span className={selected ? '' : 'is-placeholder'}>
          {selected ? selected.toLocaleDateString('en-GB') : 'Select date'}
        </span>
        <span className="broker-date-trigger-icons"><CalendarDaysIcon aria-hidden /><ChevronDownIcon aria-hidden /></span>
      </button>
      {error ? <p className="mt-1.5 text-caption font-medium text-danger">{error}</p> : help ? <p className="mt-1.5 text-caption text-muted">{help}</p> : null}
      {open && (
        <section id={calendarId} className="broker-date-calendar" role="dialog" aria-label={label}>
          <header>
            <button type="button" aria-label="Previous month" onClick={() => setMonth((date) => new Date(date.getFullYear(), date.getMonth() - 1, 1))}>
              <ChevronLeftIcon aria-hidden />
            </button>
            <strong>{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
            <button type="button" aria-label="Next month" onClick={() => setMonth((date) => new Date(date.getFullYear(), date.getMonth() + 1, 1))}>
              <ChevronRightIcon aria-hidden />
            </button>
          </header>
          <div className="broker-date-grid" role="grid">
            {weekDays.map((day) => <span key={day} role="columnheader">{day}</span>)}
            {Array.from({ length: firstDay }, (_, index) => <span key={`blank-${index}`} aria-hidden="true" />)}
            {Array.from({ length: count }, (_, index) => {
              const date = new Date(month.getFullYear(), month.getMonth(), index + 1)
              const iso = toIso(date)
              const isSelected = selected ? sameDay(date, selected) : false
              const isToday = sameDay(date, today)
              const disabled = !!minimum && date < new Date(minimum.getFullYear(), minimum.getMonth(), minimum.getDate())
              return (
                <button
                  key={iso}
                  type="button"
                  role="gridcell"
                  aria-selected={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  className={`${isSelected ? 'is-selected' : ''}${isToday ? ' is-today' : ''}`}
                  disabled={disabled}
                  onClick={() => { onChange(iso); setOpen(false) }}
                >
                  {date.getDate()}
                </button>
              )
            })}
          </div>
          <footer>
            <button type="button" onClick={() => { onChange(''); setOpen(false) }}>Clear</button>
            <button type="button" disabled={!!minimum && today < minimum} onClick={() => { onChange(toIso(today)); setOpen(false) }}>Today</button>
          </footer>
        </section>
      )}
    </div>
  )
}
