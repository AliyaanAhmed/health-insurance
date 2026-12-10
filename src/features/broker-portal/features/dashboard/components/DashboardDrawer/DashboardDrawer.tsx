import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { CloseIcon } from '../../../../components/icons'

export function DashboardDrawer({
  eyebrow,
  title,
  primary,
  onClose,
  children,
}: {
  eyebrow: string
  title: string
  primary: ReactNode
  onClose: () => void
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const element = dialog.current
    if (!element) return
    element.showModal()
    return () => element.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="bd-drawer"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="bd-drawer-panel">
        <header>
          <div>
            <p className="bd-eyebrow">{eyebrow}</p>
            <h2 id={titleId}>{title}</h2>
          </div>
          <button
            type="button"
            className="bd-icon-button"
            onClick={onClose}
            aria-label="Close panel"
          >
            <CloseIcon aria-hidden />
          </button>
        </header>
        <div className="bd-drawer-body">{children}</div>
        <footer>
          <button type="button" className="bd-cancel" onClick={onClose}>
            Cancel
          </button>
          {primary}
        </footer>
      </div>
    </dialog>
  )
}
