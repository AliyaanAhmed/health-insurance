import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { DashboardLoader } from './DashboardLoader'

export function SubmissionOverlay() {
  const element = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = element.current
    if (!dialog) return

    dialog.showModal()
    const preventClose = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', preventClose)
    return () => {
      window.removeEventListener('beforeunload', preventClose)
      dialog.close()
    }
  }, [])

  return createPortal(
    <dialog
      ref={element}
      className="dashboard-submission-overlay"
      aria-label="Submitting quote"
      onCancel={(event) => event.preventDefault()}
    >
      <DashboardLoader
        label="Submitting quote…"
        description="Custom quote submission may take some time. Please wait..."
      />
    </dialog>,
    document.body,
  )
}
