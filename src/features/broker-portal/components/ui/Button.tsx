import type { ButtonHTMLAttributes, ComponentType } from 'react'
import { LoaderCircleIcon } from '../icons'
import type { BrokerIconProps } from '../icons'
const buttonVariants = {
  primary:
    'bg-primary text-white shadow-btn hover:bg-primary-hover disabled:bg-line disabled:text-muted disabled:shadow-none',
  secondary:
    'bg-white text-ink border border-line hover:border-control hover:bg-canvas disabled:text-muted disabled:bg-canvas',
  ghost:
    'bg-transparent text-ink hover:bg-primary-soft disabled:text-muted disabled:bg-transparent',
  danger: 'bg-white text-danger border border-danger/40 hover:bg-danger-50 disabled:opacity-50',
  link: 'bg-transparent text-primary underline-offset-2 hover:underline px-0 h-auto',
}
const buttonSizes = {
  sm: 'h-9 px-3 text-[13px] font-semibold',
  md: 'h-[45px] px-5 text-[13px] font-semibold',
  lg: 'h-12 px-6 text-[15px] font-semibold',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof buttonVariants
  size?: keyof typeof buttonSizes
  loading?: boolean
  icon?: ComponentType<BrokerIconProps>
  iconRight?: ComponentType<BrokerIconProps>
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  iconRight: EndIcon,
  className = '',
  children,
  disabled,
  ...o
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded font-semibold transition-colors disabled:cursor-not-allowed ${buttonVariants[variant]} ${variant === 'link' ? '' : buttonSizes[size]} ${className}`}
      {...o}
    >
      {loading ? (
        <LoaderCircleIcon className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        Icon && <Icon className="h-4 w-4" aria-hidden />
      )}
      {children}
      {EndIcon && <EndIcon className="h-4 w-4" aria-hidden />}
    </button>
  )
}
