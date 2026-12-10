import type { BrokerIconProps } from '../icons'

type DialogProps = {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  children?: React.ReactNode
  footer?: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}
type MenuItem = {
  divider?: boolean
  key?: string
  label?: string
  disabled?: boolean
  danger?: boolean
  icon?: React.ComponentType<BrokerIconProps>
  onClick?: () => void
}
type DropdownMenuProps = {
  label: string
  trigger?: (controls: { open: boolean; toggle: () => void }) => React.ReactNode
  children?: (controls: { close: () => void }) => React.ReactNode
  items?: readonly MenuItem[]
  align?: 'left' | 'right'
}
import * as React from 'react'
import { CloseIcon, EllipsisIcon } from '../icons'
import { Button } from './Button'
export function Dialog({ open, onClose, title, children, footer, size = 'md' }: DialogProps) {
  const l = React.useRef<HTMLDivElement>(null)
  if (
    (React.useEffect(() => {
      var f
      if (!open) return
      const o = document.activeElement instanceof HTMLElement ? document.activeElement : null
      const d = l.current
      if (!d) return
      const u = () =>
        d.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        )
      if (!((f = u()[0]) == null)) {
        f.focus()
      }
      const m = (v: KeyboardEvent) => {
        if ((v.key === 'Escape' && onClose(), v.key === 'Tab')) {
          const b = [...u()]
          if (!b.length) return
          if (v.shiftKey && document.activeElement === b[0]) {
            v.preventDefault()
            b[b.length - 1].focus()
          } else {
            if (!v.shiftKey && document.activeElement === b[b.length - 1]) {
              v.preventDefault()
              b[0].focus()
            }
          }
        }
      }
      document.addEventListener('keydown', m)
      return () => {
        var v
        document.removeEventListener('keydown', m)
        if (!((v = o == null ? undefined : o.focus) == null)) {
          v.call(o)
        }
      }
    }, [open, onClose]),
    !open)
  )
    return null
  const c = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-4xl', xl: 'max-w-6xl' }[size]
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 p-4"
      onMouseDown={(o) => o.target === o.currentTarget && onClose()}
    >
      <div
        ref={l}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`flex max-h-[90vh] w-full ${c} flex-col rounded-lg bg-white shadow-xl`}
      >
        <div className="flex items-center justify-between border-b border-line-subtle px-6 py-5">
          <h2 id="modal-title" className="text-h2">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-full border border-line p-2 hover:bg-primary-soft"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-auto px-6 py-4">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-line-subtle px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel = 'Confirm',
  danger,
}: Pick<DialogProps, 'open' | 'onClose' | 'title'> & {
  onConfirm: () => void
  body: React.ReactNode
  confirmLabel?: string
  danger?: boolean
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {'Cancel'}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p>{body}</p>
    </Dialog>
  )
}
export function DropdownMenu({
  label,
  trigger,
  items,
  align = 'right',
  children,
}: DropdownMenuProps) {
  const [i, l] = React.useState(false)
  const c = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const o = (u: MouseEvent) => {
      if (c.current && u.target instanceof Node && !c.current.contains(u.target)) {
        l(false)
      }
    }
    const d = (u: KeyboardEvent) => u.key === 'Escape' && l(false)
    document.addEventListener('mousedown', o)
    document.addEventListener('keydown', d)
    return () => {
      document.removeEventListener('mousedown', o)
      document.removeEventListener('keydown', d)
    }
  }, [])
  return (
    <div className="relative inline-block" ref={c}>
      {trigger ? (
        trigger({ open: i, toggle: () => l((o) => !o) })
      ) : (
        <button
          type="button"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={i}
          onClick={(o) => {
            o.stopPropagation()
            l((d) => !d)
          }}
          className="rounded-full p-2 text-muted hover:bg-primary-soft hover:text-primary"
        >
          <EllipsisIcon className="h-4 w-4" />
        </button>
      )}
      {i && (
        <div
          role="menu"
          className={`absolute z-30 mt-1 min-w-[220px] rounded border border-line bg-white py-1.5 shadow-lg ${align === 'right' ? 'end-0' : 'start-0'}`}
          onClick={(o) => o.stopPropagation()}
        >
          {children
            ? children({ close: () => l(false) })
            : items?.map((o) =>
                o.divider ? (
                  <hr key={o.key} className="my-1 border-line" />
                ) : (
                  <button
                    key={o.label}
                    role="menuitem"
                    type="button"
                    disabled={o.disabled}
                    onClick={() => {
                      var d
                      l(false)
                      if (!((d = o.onClick) == null)) {
                        d.call(o)
                      }
                    }}
                    className={`flex w-full items-center gap-2 px-4 py-2.5 text-start text-body hover:bg-primary-soft disabled:text-muted disabled:hover:bg-transparent ${o.danger ? 'text-danger' : ''}`}
                  >
                    {o.icon && <o.icon className="h-4 w-4" aria-hidden />} {o.label}
                  </button>
                ),
              )}
        </div>
      )}
    </div>
  )
}
