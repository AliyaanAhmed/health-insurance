import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CheckIcon, ChevronDownIcon } from '../../icons'
import styles from './styles/choice-dropdown.css?inline'

export function ChoiceDropdown({
  label, value, options, onChange, help, icon, placeholder = 'Select', hideLabel = false,
}: {
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
  help?: string
  icon?: ReactNode
  placeholder?: string
  hideLabel?: boolean
}) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (!open) return
    list.current?.focus()
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  function openList() {
    setActive(Math.max(0, options.indexOf(value)))
    setOpen(true)
  }

  function closeList() {
    setOpen(false)
    trigger.current?.focus()
  }

  function select(option: string) {
    onChange(option)
    closeList()
  }

  return (
    <div ref={root} className="broker-choice" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <style>{styles}</style>
      <label id={`${id}-label`} htmlFor={id} className={hideLabel ? 'sr-only' : 'wf-label'}>{label}</label>
      <div className="broker-choice-anchor">
      <button
        ref={trigger}
        id={id}
        type="button"
        className="wf-input broker-choice-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-options` : undefined}
        aria-labelledby={hideLabel ? `${id}-value` : `${id}-label ${id}-value`}
        aria-describedby={help ? `${id}-help` : undefined}
        onClick={() => open ? closeList() : openList()}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            openList()
          }
        }}
      >
        <span>{icon}<span id={`${id}-value`}>{value || placeholder}</span></span>
        <ChevronDownIcon aria-hidden />
      </button>
      {open && (
        <ul
          ref={list}
          id={`${id}-options`}
          className="broker-choice-options"
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={options[active] ? `${id}-option-${active}` : undefined}
          onKeyDown={(event) => {
            const { key } = event
            if (key === 'Tab') { closeList(); return }
            if (key === 'Escape') { event.preventDefault(); closeList(); return }
            if ((key === 'Enter' || key === ' ') && options[active]) {
              event.preventDefault()
              select(options[active])
              return
            }
            if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
              event.preventDefault()
              setActive((current) => {
                if (key === 'Home') return 0
                if (key === 'End') return options.length - 1
                return Math.min(options.length - 1, Math.max(0, current + (key === 'ArrowDown' ? 1 : -1)))
              })
            }
          }}
        >
          {options.map((option, index) => (
            <li
              id={`${id}-option-${index}`}
              key={option}
              role="option"
              aria-selected={option === value}
              data-active={index === active}
              onPointerMove={() => setActive(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => select(option)}
            >
              {option}{option === value && <CheckIcon aria-hidden />}
            </li>
          ))}
        </ul>
      )}
      </div>
      {help && <p id={`${id}-help`} className="broker-choice-help">{help}</p>}
    </div>
  )
}
