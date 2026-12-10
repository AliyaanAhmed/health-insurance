import type { ReactNode } from 'react'
import { ArrowRight } from '@phosphor-icons/react'

export function PrimaryButton({
  children,
  onClick,
  type = 'button',
  busy = false,
}: {
  children: ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  busy?: boolean
}) {
  return (
    <button
      type={type}
      className="button primary"
      onClick={onClick}
      disabled={busy}
      aria-busy={busy}
    >
      {children}
      <ArrowRight className="directional" size={19} />
    </button>
  )
}
