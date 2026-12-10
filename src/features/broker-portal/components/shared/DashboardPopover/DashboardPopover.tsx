import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export function DashboardPopover({
  label,
  trigger,
  children,
  className = '',
  buttonClassName = '',
}: {
  label?: string
  trigger: ReactNode
  children: (close: () => void) => ReactNode
  className?: string
  buttonClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])
  return (
    <div
      ref={root}
      className={`bd-popover-anchor ${className}`}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.stopPropagation()
          setOpen(false)
          button.current?.focus()
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        className={buttonClassName}
        onClick={() => setOpen(!open)}
      >
        {trigger}
      </button>
      {open && (
        <div id={id} className="bd-popover">
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}
