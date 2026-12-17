import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { DashboardLoader } from './DashboardLoader'

export function SubmissionOverlay() {
  const element = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    const siblings = [...document.body.children].filter((child) => child !== element.current) as HTMLElement[]
    const previousInert = siblings.map((child) => child.inert)
    siblings.forEach((child) => { child.inert = true })
    document.body.style.overflow = 'hidden'
    element.current?.focus()
    const preventClose = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', preventClose)
    return () => {
      siblings.forEach((child, index) => { child.inert = previousInert[index] })
      document.body.style.overflow = overflow
      window.removeEventListener('beforeunload', preventClose)
      previousFocus?.focus()
    }
  }, [])
  return createPortal(
    <div ref={element} role="dialog" aria-modal="true" aria-label="Submitting quote" tabIndex={-1}
      onKeyDown={(event) => { if (event.key === 'Tab' || event.key === 'Escape') event.preventDefault() }}
      style={{ position: 'fixed', inset: 0, zIndex: 2147483647, overflow: 'auto', background: '#f6fbfa' }}>
      <DashboardLoader label="Custom quote submission may take some time. Please wait..." />
    </div>, document.body,
  )
}
