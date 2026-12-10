import { useEffect, useId, useRef, useState } from 'react'
import { CalendarDaysIcon, ChevronLeftIcon, ChevronRightIcon } from '../../../../components/icons'

const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const dateToIso = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
const parseIsoDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number)
  return year && month && day ? new Date(year, month - 1, day) : null
}
const sameDate = (left: Date, right: Date) =>
  left.getFullYear() === right.getFullYear() &&
  left.getMonth() === right.getMonth() &&
  left.getDate() === right.getDate()

export function QuoteDateFilter({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(() => {
    const initial = parseIsoDate(value) ?? new Date()
    return new Date(initial.getFullYear(), initial.getMonth(), 1)
  })
  const [alignEnd, setAlignEnd] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const calendarId = useId()
  const selectedDate = parseIsoDate(value)
  const firstWeekday = new Date(month.getFullYear(), month.getMonth(), 1).getDay()
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const today = new Date()

  function toggleCalendar() {
    if (!open && triggerRef.current) {
      const bounds = triggerRef.current.getBoundingClientRect()
      const rtl = getComputedStyle(triggerRef.current).direction === 'rtl'
      const calendarWidth = Math.min(288, window.innerWidth - 32)
      setAlignEnd(rtl ? bounds.left < calendarWidth + 16 : bounds.right + calendarWidth > window.innerWidth - 16)
      const initial = selectedDate ?? new Date()
      setMonth(new Date(initial.getFullYear(), initial.getMonth(), 1))
    }
    setOpen((current) => !current)
  }

  useEffect(() => {
    if (!open) return
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (rootRef.current && event.target instanceof Node && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOnOutsidePointer)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const displayValue = selectedDate
    ? selectedDate.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
    : 'mm/dd/yyyy'

  return (
    <div ref={rootRef} className="quote-date-filter">
      <span className="quote-filter-label">{label}</span>
      <button
        ref={triggerRef}
        type="button"
        className="quote-filter-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? calendarId : undefined}
        onClick={toggleCalendar}
      >
        <span className={`quote-filter-value${selectedDate ? '' : ' is-placeholder'}`}>{displayValue}</span>
        <CalendarDaysIcon aria-hidden />
      </button>
      {open && (
        <section
          id={calendarId}
          className={`quote-date-calendar${alignEnd ? ' align-end' : ''}`}
          role="dialog"
          aria-label={label}
        >
          <header className="quote-calendar-header">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}
            >
              <ChevronLeftIcon aria-hidden />
            </button>
            <strong>{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}
            >
              <ChevronRightIcon aria-hidden />
            </button>
          </header>
          <div className="quote-calendar-grid" role="grid">
            {weekdays.map((weekday) => <span key={weekday} role="columnheader">{weekday}</span>)}
            {Array.from({ length: firstWeekday }, (_, index) => <span key={`blank-${index}`} aria-hidden="true" />)}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const date = new Date(month.getFullYear(), month.getMonth(), index + 1)
              const isSelected = selectedDate ? sameDate(date, selectedDate) : false
              const isToday = sameDate(date, today)
              return (
                <button
                  key={date.getDate()}
                  type="button"
                  role="gridcell"
                  aria-selected={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  className={`${isSelected ? 'is-selected' : ''}${isToday ? ' is-today' : ''}`}
                  onClick={() => {
                    onChange(dateToIso(date))
                    setOpen(false)
                  }}
                >
                  {date.getDate()}
                </button>
              )
            })}
          </div>
          <footer className="quote-calendar-footer">
            <button type="button" onClick={() => { onChange(''); setOpen(false) }}>Clear</button>
            <button type="button" onClick={() => { onChange(dateToIso(today)); setOpen(false) }}>Today</button>
          </footer>
        </section>
      )}
    </div>
  )
}
