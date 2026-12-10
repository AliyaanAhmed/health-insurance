import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from '@phosphor-icons/react'
import { useLanguage } from '../../i18n/languageContext'

export function Modal({
  open,
  onClose,
  title,
  children,
  className = '',
  dismissible = true,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  className?: string
  dismissible?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useLanguage()
  useEffect(() => {
    if (!open || !ref.current) return
    const previous = document.activeElement as HTMLElement | null
    const fallback = previous
      ?.closest('.personal-inquiry-card')
      ?.querySelector<HTMLElement>('.request-card-open')
    const dialog = ref.current
    dialog.showModal()
    return () => {
      dialog.close()
      if (previous?.isConnected) previous.focus()
      else fallback?.focus()
    }
  }, [open])
  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      onCancel={(event) => {
        event.preventDefault()
        if (dismissible) onClose()
      }}
      onClick={(event) => {
        if (dismissible && event.target === ref.current) onClose()
      }}
      aria-labelledby={`${title.replace(/\W/g, '')}-title`}
    >
      <div className="modal-header">
        <h2 id={`${title.replace(/\W/g, '')}-title`}>{t(title)}</h2>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label={t('Close')}
          type="button"
          disabled={!dismissible}
        >
          <X size={20} />
        </button>
      </div>
      {open && children}
    </dialog>
  )
}
