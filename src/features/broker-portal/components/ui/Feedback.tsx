import type { CSSProperties, ReactNode } from 'react'
import { quoteStatuses } from '../../data/demoQuotes'
import {
  CircleCheckIcon,
  CircleExclamationPointIcon,
  CloseIcon,
  InfoIcon,
  RefreshCwIcon,
  TriangleExclamationPointIcon,
} from '../icons'
import { Illustration } from './Illustration'
import { Button } from './Button'
const badgeTones = {
  neutral: 'bg-canvas text-wf-700 border-line',
  muted: 'bg-white text-muted border-line',
  info: 'bg-primary-soft text-primary border-primary/20',
  accent: 'bg-primary-soft text-primary border-primary/20',
  success: 'bg-primary-soft text-success border-success/25',
  warning: 'bg-white text-warning border-gold',
  gold: 'bg-gold text-ink border-gold',
  danger: 'bg-danger-50 text-danger border-danger/25',
}
export function Badge({
  tone = 'neutral',
  children,
  className = '',
}: {
  tone?: keyof typeof badgeTones
  children?: ReactNode
  className?: string
}) {
  return (
    <span
      className={`inline-flex h-7 items-center whitespace-nowrap rounded-full border px-3 text-[12px] font-semibold ${badgeTones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
export function QuoteStatusBadge({ status }: { status: string }) {
  const quoteStatus =
    status in quoteStatuses ? quoteStatuses[status as keyof typeof quoteStatuses] : undefined
  const tone = quoteStatus?.tone
  return (
    <Badge tone={tone && tone in badgeTones ? (tone as keyof typeof badgeTones) : 'neutral'}>
      {quoteStatus?.label ?? status}
    </Badge>
  )
}
const alertTones = {
  info: { icon: InfoIcon, cls: 'border-line bg-white [&>svg]:text-primary' },
  warning: { icon: TriangleExclamationPointIcon, cls: 'border-gold bg-white [&>svg]:text-warning' },
  error: { icon: CircleExclamationPointIcon, cls: 'border-danger/30 bg-danger-50 text-danger' },
  success: { icon: CircleCheckIcon, cls: 'border-primary/20 bg-primary-soft [&>svg]:text-success' },
}
export function Alert({
  type = 'info',
  title,
  children,
  action,
  onClose,
}: {
  type?: keyof typeof alertTones
  title?: ReactNode
  children?: ReactNode
  action?: ReactNode
  onClose?: () => void
}) {
  const { icon: Icon, cls } = alertTones[type]
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded border p-4 ${cls}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold text-ink">{title}</p>}
        {children && <div className="text-body">{children}</div>}
      </div>
      {action}
      {onClose && (
        <button type="button" aria-label="Dismiss" onClick={onClose}>
          <CloseIcon className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
export function Skeleton({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return <div className={`wf-skeleton ${className}`} style={style} aria-hidden />
}
export function LoadingTable({ rows = 5, cols = 6 }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, a) => (
        <div
          key={a}
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}
        >
          {Array.from({ length: cols }).map((_, i) => (
            <Skeleton key={i} className="h-4" />
          ))}
        </div>
      ))}
    </div>
  )
}
export function ImagePlaceholder({
  className = '',
  label,
}: {
  className?: string
  label?: string
}) {
  return (
    <div
      role="img"
      aria-label={label || 'Image placeholder'}
      className={`relative overflow-hidden rounded bg-primary-soft ${className}`}
    >
      <svg
        className="absolute inset-0 h-full w-full text-primary/25"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
        aria-hidden
      >
        <line
          x1="0"
          y1="0"
          x2="100"
          y2="100"
          stroke="currentColor"
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1="100"
          y1="0"
          x2="0"
          y2="100"
          stroke="currentColor"
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {label && (
        <span className="absolute inset-x-0 bottom-2 text-center text-caption text-label">
          {label}
        </span>
      )}
    </div>
  )
}
export function EmptyState({
  title,
  body,
  action,
  illustration = 'empty',
}: {
  title: ReactNode
  body?: ReactNode
  action?: ReactNode
  illustration?: string
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <Illustration name={illustration} className="mb-4 h-24 w-28" />
      <h3>{title}</h3>
      {body && <p className="mt-1 max-w-md text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
export function ErrorState({
  title = 'Something went wrong',
  body = 'We could not load this data. Check your connection and try again.',
  onRetry,
}: {
  title?: ReactNode
  body?: ReactNode
  onRetry?: () => void
}) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-16 text-center">
      <CircleExclamationPointIcon className="mb-3 h-10 w-10 text-danger" aria-hidden />
      <h3>{title}</h3>
      <p className="mt-1 max-w-md text-muted">{body}</p>
      {onRetry && (
        <Button variant="secondary" icon={RefreshCwIcon} className="mt-4" onClick={onRetry}>
          {'Try again'}
        </Button>
      )}
    </div>
  )
}
