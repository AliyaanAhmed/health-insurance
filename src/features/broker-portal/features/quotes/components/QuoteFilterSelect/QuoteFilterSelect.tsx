import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CheckIcon, ChevronDownIcon } from '../../../../components/icons'

export type QuoteFilterOption = { value: string; label: string }

export function QuoteFilterSelect({
  label,
  value,
  options,
  onChange,
  icon,
  compact = false,
}: {
  label: string
  value: string
  options: readonly QuoteFilterOption[]
  onChange: (value: string) => void
  icon?: ReactNode
  compact?: boolean
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  const selected = options.find((option) => option.value === value) ?? options[0]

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

  return (
    <div ref={rootRef} className={`quote-filter-select${compact ? ' is-compact' : ''}`}>
      {!compact && <span className="quote-filter-label">{label}</span>}
      <button
        ref={triggerRef}
        type="button"
        className="quote-filter-trigger"
        aria-label={compact ? label : undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((current) => !current)}
      >
        {icon && <span className="quote-filter-trigger-icon" aria-hidden="true">{icon}</span>}
        <span className="quote-filter-value">{selected?.label ?? label}</span>
        <ChevronDownIcon className="quote-filter-chevron" aria-hidden />
      </button>
      {open && (
        <div id={menuId} className="quote-filter-menu" role="listbox" aria-label={label}>
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={value === option.value}
              className="quote-filter-option"
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
            >
              <span>{option.label}</span>
              {value === option.value && <CheckIcon aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
