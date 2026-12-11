import {
  CheckIcon,
  ChevronDownIcon,
  CircleExclamationPointIcon,
  CloseIcon,
  CopyIcon,
  PencilIcon,
  RefreshCwIcon,
  SparklesIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from '../icons'
import { Skeleton } from '../ui/Feedback'
import { Button } from '../ui/Button'
import { useBroker } from '../../state/BrokerProvider'
import * as React from 'react'
import { useToast } from '../ui/ToastProvider'
import { formatDateTime } from '../../lib/formatters'
export const aiDisclaimer = 'AI-generated. Review before use.'
type AiDataProps<T> = {
  title?: string
  area?: string
  generate: (run: number) => T | null | undefined
  deps?: React.DependencyList
  emptyText?: string
  className?: string
}

export function AiBadge({
  className = '',
  children = 'AI',
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <span className={`eyebrow inline-flex items-center gap-1.5 text-primary ${className}`}>
      <SparklesIcon className="h-3.5 w-3.5" aria-hidden /> {children}
    </span>
  )
}
export function AiPill({ children, title }: React.PropsWithChildren<{ title?: string }>) {
  return (
    <span
      title={title ? `${title} · ${aiDisclaimer}` : aiDisclaimer}
      className="inline-flex max-w-full items-center gap-1 rounded-full border border-primary/20 bg-primary-soft px-2.5 py-0.5 text-[12px] font-medium text-primary"
    >
      <SparklesIcon className="h-3 w-3 shrink-0" aria-hidden />
      <span className="sr-only">{'AI insight:'}</span>
      <span className="truncate">{children}</span>
    </span>
  )
}
const aiShellClass = 'ai-shell'
export function AiLoading({ label = 'Analyzing…', lines = 3 }) {
  return (
    <div role="status" aria-live="polite" className="space-y-2">
      <p className="flex items-center gap-2 text-caption font-semibold text-primary">
        <SparklesIcon className="h-3.5 w-3.5 animate-pulse" aria-hidden /> {label}
      </p>
      {Array.from({ length: lines }).map((_, a) => (
        <Skeleton key={a} className="h-3" style={{ width: `${92 - a * 14}%` }} />
      ))}
    </div>
  )
}
export function AiError({
  onRetry,
  text = 'The AI service didn’t respond. Nothing was changed.',
}: {
  onRetry?: () => void
  text?: string
}) {
  return (
    <div role="alert" className="flex items-center gap-3 text-caption">
      <CircleExclamationPointIcon className="h-4 w-4 text-danger" aria-hidden />
      <span className="flex-1">{text}</span>
      {onRetry && (
        <Button size="sm" variant="secondary" icon={RefreshCwIcon} onClick={onRetry}>
          {'Retry'}
        </Button>
      )}
    </div>
  )
}
export function AiEmpty({ text = 'Not enough data to generate this yet.' }) {
  return <p className="text-caption text-muted">{text}</p>
}
function useAiResult<T>(e: AiDataProps<T>['generate'], t: React.DependencyList, r = 900) {
  const { viewState } = useBroker()
  const [s, i] = React.useState('generating')
  const [l, c] = React.useState<T | null | undefined>(null)
  const [o, d] = React.useState<Date | null>(null)
  const [u, m] = React.useState(0)
  const f = React.useRef(e)
  f.current = e
  React.useEffect(() => {
    i('generating')
    const b = setTimeout(() => {
      if (viewState === 'loading') return
      if (viewState === 'error') {
        i('error')
        return
      }
      const h = viewState === 'empty' ? null : f.current(u)
      c(h)
      d(new Date())
      i(h == null || (Array.isArray(h) && h.length === 0) ? 'empty' : 'ready')
    }, r)
    return () => clearTimeout(b)
  }, [...t, u, viewState, r])
  const v = React.useCallback(() => m((b) => b + 1), [])
  return { state: s, data: l, at: o, regenerate: v, run: u }
}
function AiRating() {
  const e = useToast()
  const [t, r] = React.useState<'up' | 'down' | null>(null)
  const a = (s: 'up' | 'down') => {
    r(s)
    e('Thanks, your feedback helps improve AI suggestions', 'info')
  }
  return (
    <span className="flex items-center gap-1">
      <button
        type="button"
        aria-label="Helpful"
        aria-pressed={t === 'up'}
        onClick={() => a('up')}
        className={`rounded-full p-1.5 hover:bg-white ${t === 'up' ? 'bg-white text-primary' : 'text-muted'}`}
      >
        <ThumbsUpIcon className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label="Not helpful"
        aria-pressed={t === 'down'}
        onClick={() => a('down')}
        className={`rounded-full p-1.5 hover:bg-white ${t === 'down' ? 'bg-white text-primary' : 'text-muted'}`}
      >
        <ThumbsDownIcon className="h-4 w-4" />
      </button>
    </span>
  )
}
export function AiResult<T>({
  title,
  area,
  generate,
  deps = [],
  render,
  copyText,
  emptyText,
  generatingLabel,
  className = '',
  actions,
}: AiDataProps<T> & {
  title: string
  render: (data: T, run: number) => React.ReactNode
  copyText?: (data: T) => string
  generatingLabel?: string
  actions?: React.ReactNode
}) {
  const { aiPrefs } = useBroker()
  const m = useToast()
  const f = useAiResult(generate, deps)
  if (area && aiPrefs[area] === false) return null
  const v = async () => {
    try {
      await navigator.clipboard.writeText(copyText && f.data != null ? copyText(f.data) : '')
      m('Copied to clipboard')
    } catch {
      m('Copy was blocked by the browser', 'error')
    }
  }
  return (
    <section className={`${aiShellClass} ai-border-beam p-4 ${className}`} aria-label={`AI: ${title}`}>
      <header className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="min-w-0">
          <AiBadge>{'AI summary'}</AiBadge>
          <h3 className="mt-1">{title}</h3>
        </div>
        <div className="ms-auto flex items-center gap-1">{actions}</div>
      </header>
      {f.state === 'generating' && <AiLoading label={generatingLabel} />}
      {f.state === 'error' && <AiError onRetry={f.regenerate} />}
      {f.state === 'empty' && <AiEmpty text={emptyText} />}
      {f.state === 'ready' && f.data != null && render(f.data, f.run)}
      <footer className="mt-4 flex flex-wrap items-center gap-2 border-t border-primary/15 pt-3 text-caption text-muted">
        <span>{aiDisclaimer}</span>
        {f.at && f.state === 'ready' && (
          <span>
            {'· Generated '}
            {formatDateTime(f.at)}
          </span>
        )}
        <span className="ms-auto flex items-center gap-1 font-semibold text-primary">
          <button
            type="button"
            onClick={f.regenerate}
            className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-white"
          >
            <RefreshCwIcon className="h-3.5 w-3.5" aria-hidden />
            {' Regenerate'}
          </button>
          <button
            type="button"
            onClick={v}
            disabled={f.state !== 'ready'}
            className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-white disabled:text-muted"
          >
            <CopyIcon className="h-3.5 w-3.5" aria-hidden />
            {' Copy'}
          </button>
          <AiRating />
        </span>
      </footer>
    </section>
  )
}
export function AiSuggestion({
  title,
  children,
  why,
  data = [],
  onAccept,
  acceptLabel = 'Apply',
  onEdit,
  editLabel = 'Edit',
  area,
  auditText,
  quoteId,
  compact,
  confidence,
  className = '',
}: React.PropsWithChildren<{
  title: string
  why?: React.ReactNode
  data?: readonly string[]
  onAccept?: () => void
  acceptLabel?: string
  onEdit?: () => void
  editLabel?: string
  area?: string
  auditText?: string
  quoteId?: string
  compact?: boolean
  confidence?: number
  className?: string
}>) {
  const { aiPrefs, logAudit } = useBroker()
  const C = useToast()
  const [y, p] = React.useState(false)
  const [x, N] = React.useState('open')
  if (area && aiPrefs[area] === false) return null
  if (x === 'dismissed')
    return (
      <p className="text-caption text-muted">
        {'Suggestion dismissed. '}
        <button
          type="button"
          className="font-semibold text-primary hover:underline"
          onClick={() => N('open')}
        >
          {'Undo'}
        </button>
      </p>
    )
  const A = () => {
    if (!(onAccept == null)) {
      onAccept()
    }
    N('accepted')
    logAudit({
      action: `Applied AI suggestion: ${auditText ?? title}`,
      quoteId,
      ai: true,
    })
    C(`Applied: ${auditText ?? title}`)
  }
  const S =
    'inline-flex items-center gap-1 rounded px-1 py-1 text-[13px] font-semibold hover:underline underline-offset-2'
  return (
    <div
      className={`${aiShellClass} ${compact ? 'p-3.5' : 'p-4'} ${className}`}
      role="group"
      aria-label={`AI suggestion: ${title}`}
    >
      {!compact && <AiBadge className="mb-1.5">{'AI suggestion'}</AiBadge>}
      <div className="flex items-start gap-2">
        {compact && <SparklesIcon className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />}
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink">
            {title}
            {confidence != null && (
              <span className="ms-2 rounded-full bg-white px-2 py-0.5 text-[12px] font-semibold text-primary">
                {Math.round(confidence * 100)}
                {'% confidence'}
              </span>
            )}
          </p>
          {children && <div className="mt-1 text-body text-wf-700">{children}</div>}
          {y && (
            <div className="mt-2 rounded border border-primary/15 bg-white p-3 text-caption">
              <p>
                <span className="font-semibold text-ink">{'Why: '}</span>
                {why}
              </p>
              {data.length > 0 && (
                <p className="mt-1 text-muted">
                  {'Data used: '}
                  {data.join(', ')}
                </p>
              )}
            </div>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            {x === 'accepted' ? (
              <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-success">
                <CheckIcon className="h-4 w-4" aria-hidden />
                {' Applied'}
              </span>
            ) : (
              <>
                {onAccept && (
                  <button type="button" onClick={A} className={`${S} text-primary`}>
                    <CheckIcon className="h-4 w-4" aria-hidden />
                    {acceptLabel}
                  </button>
                )}
                {onEdit && (
                  <button type="button" onClick={onEdit} className={`${S} text-ink`}>
                    <PencilIcon className="h-3.5 w-3.5" aria-hidden />
                    {editLabel}
                  </button>
                )}
                <button type="button" onClick={() => N('dismissed')} className={`${S} text-muted`}>
                  <CloseIcon className="h-3.5 w-3.5" aria-hidden />
                  {'Dismiss'}
                </button>
              </>
            )}
            {why && (
              <button
                type="button"
                aria-expanded={y}
                onClick={() => p((k) => !k)}
                className={`${S} text-primary`}
              >
                {'Why? '}
                <ChevronDownIcon className={`h-3 w-3 ${y ? 'rotate-180' : ''}`} aria-hidden />
              </button>
            )}
            {!compact && <span className="ms-auto text-caption text-muted">{aiDisclaimer}</span>}
          </div>
        </div>
      </div>
    </div>
  )
}
export function AiInsight<T>({
  area,
  deps = [],
  generate,
  children,
  title,
  emptyText,
  className = '',
}: AiDataProps<T> & { children: (data: T) => React.ReactNode }) {
  const { aiPrefs } = useBroker()
  const o = useAiResult(generate, deps)
  return area && aiPrefs[area] === false ? null : (
    <div className={className}>
      {title && (
        <div className="mb-2">
          <AiBadge>{'AI suggestion'}</AiBadge>
          <p className="mt-0.5 font-display text-[16px] font-bold text-ink">{title}</p>
        </div>
      )}
      {o.state === 'generating' && (
        <div className={`${aiShellClass} p-4`}>
          <AiLoading />
        </div>
      )}
      {o.state === 'error' && (
        <div className={`${aiShellClass} p-4`}>
          <AiError onRetry={o.regenerate} />
        </div>
      )}
      {o.state === 'empty' && emptyText && (
        <div className={`${aiShellClass} p-4`}>
          <AiEmpty text={emptyText} />
        </div>
      )}
      {o.state === 'ready' && o.data != null && children(o.data)}
    </div>
  )
}
