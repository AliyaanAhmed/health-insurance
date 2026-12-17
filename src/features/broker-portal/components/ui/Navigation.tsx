import type { KeyboardEvent, ReactNode } from 'react'
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons'
import { Link } from 'react-router-dom'
type BreadcrumbItem = {
  label: string
  id?: string
} & ({ to?: string; onClick?: never } | { to?: never; onClick: () => void })

export function Breadcrumb({
  items,
  current = 'page',
}: {
  items: readonly BreadcrumbItem[]
  current?: 'page' | 'step'
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 text-caption text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => (
          <li key={item.id ?? item.label} className="flex items-center gap-1.5">
            {index > 0 && <ChevronRightIcon className="h-3 w-3 rtl:rotate-180" aria-hidden />}
            {item.to && index < items.length - 1 ? (
              <Link to={item.to} className="hover:text-primary hover:underline">
                {item.label}
              </Link>
            ) : item.onClick && index < items.length - 1 ? (
              <button
                type="button"
                onClick={item.onClick}
                className="hover:text-primary hover:underline"
              >
                {item.label}
              </button>
            ) : (
              <span
                aria-current={index === items.length - 1 ? current : undefined}
                className={
                  index === items.length - 1
                    ? 'inline-flex items-center rounded-pill bg-primary-soft px-3 py-1 font-semibold text-primary'
                    : ''
                }
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
export function Tabs({
  tabs,
  value,
  onChange,
  label = 'Tabs',
  wrap = false,
}: {
  tabs: readonly { id: string; label: string; count?: number; error?: boolean; icon?: ReactNode }[]
  value: string
  onChange: (id: string) => void
  label?: string
  wrap?: boolean
}) {
  const s = (i: KeyboardEvent<HTMLButtonElement>, l: number) => {
    var c
    if (i.key === 'ArrowRight' || i.key === 'ArrowLeft') {
      i.preventDefault()
      const o = (l + (i.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
      onChange(tabs[o].id)
      if (!((c = document.getElementById(`tab-${tabs[o].id}`)) == null)) {
        c.focus()
      }
    }
  }
  return (
    <div
      role="tablist"
      aria-label={label}
      className={`flex gap-2 ${wrap ? 'flex-wrap' : 'overflow-x-auto'} border-b border-line-subtle`}
    >
      {tabs.map((i, l) => {
        const c = i.id === value
        return (
          <button
            key={i.id}
            id={`tab-${i.id}`}
            role="tab"
            type="button"
            aria-selected={c}
            tabIndex={c ? 0 : -1}
            onKeyDown={(o) => s(o, l)}
            onClick={() => onChange(i.id)}
            className={`-mb-px flex h-12 shrink-0 items-center gap-2 border-b-[3px] px-3 text-[14px] font-semibold ${c ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-ink'}`}
          >
            {i.icon}
            {i.label}
            {i.count != null && (
              <span
                className={`rounded-pill px-2 text-[12px] ${c ? 'bg-primary-soft' : 'bg-canvas'}`}
              >
                {i.count}
              </span>
            )}
            {i.error && <span className="h-2 w-2 rounded-full bg-danger" aria-label="has errors" />}
          </button>
        )
      })}
    </div>
  )
}
export function ProgressSteps({
  steps,
  onStepClick,
}: {
  steps: readonly { state: 'complete' | 'current' | 'upcoming' | 'error'; label: string }[]
  onStepClick?: (index: number) => void
}) {
  return (
    <ol className="flex w-full items-center gap-2 overflow-x-auto" aria-label="Quote steps">
      {steps.map((r, a) => {
        const s = {
          complete: 'bg-primary-soft text-primary border-primary',
          current: 'bg-primary text-white border-primary',
          upcoming: 'bg-white text-muted border-line',
          error: 'bg-white text-danger border-danger',
        }[r.state]
        const i = onStepClick && r.state !== 'upcoming'
        const l = (
          <>
            <span
              className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-caption font-semibold ${s}`}
            >
              {r.state === 'complete' ? <CheckIcon className="h-4 w-4" aria-hidden /> : a + 1}
              {r.state === 'error' && (
                <span className="absolute -end-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-danger" />
              )}
            </span>
            <span
              className={`whitespace-nowrap text-body ${r.state === 'current' ? 'font-semibold text-ink' : r.state === 'upcoming' ? 'text-muted' : 'text-wf-700'}`}
            >
              {r.label}
            </span>
          </>
        )
        return (
          <li
            key={r.label}
            className="flex flex-1 items-center gap-2"
            aria-current={r.state === 'current' ? 'step' : undefined}
          >
            {i ? (
              <button
                type="button"
                onClick={() => onStepClick(a)}
                className="flex items-center gap-2 rounded"
              >
                {l}
              </button>
            ) : (
              <div className="flex items-center gap-2">{l}</div>
            )}
            {a < steps.length - 1 && (
              <span
                className={`h-0.5 min-w-[16px] flex-1 rounded-full ${r.state === 'complete' ? 'bg-primary' : 'bg-line'}`}
                aria-hidden
              />
            )}
            <span className="sr-only">{r.state}</span>
          </li>
        )
      })}
    </ol>
  )
}
export function Pagination({
  page,
  pageCount,
  onPage,
  pageSize,
  onPageSize,
  total,
}: {
  page: number
  pageCount: number
  onPage: (page: number) => void
  pageSize: number
  onPageSize: (size: number) => void
  total: number
}) {
  const l = total === 0 ? 0 : (page - 1) * pageSize + 1
  const c = Math.min(total, page * pageSize)
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 text-caption">
      <div className="flex items-center gap-2">
        <label htmlFor="rpp">{'Rows per page'}</label>
        <select
          id="rpp"
          value={pageSize}
          onChange={(o) => onPageSize(Number(o.target.value))}
          className="wf-input h-9 w-20 px-2"
        >
          {[10, 20, 30].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <span className="text-muted">
          {l}
          {'–'}
          {c}
          {' of '}
          {total}
        </span>
      </div>
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="rounded p-2 hover:bg-primary-soft disabled:text-wf-200"
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        {Array.from({ length: pageCount }).map((_, d) => (
          <button
            key={d}
            type="button"
            aria-current={page === d + 1 ? 'page' : undefined}
            onClick={() => onPage(d + 1)}
            className={`h-9 min-w-[36px] rounded px-2 font-semibold ${page === d + 1 ? 'bg-primary text-white' : 'hover:bg-primary-soft'}`}
          >
            {d + 1}
          </button>
        ))}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPage(page + 1)}
          className="rounded p-2 hover:bg-primary-soft disabled:text-wf-200"
        >
          <ChevronRightIcon className="h-4 w-4" />
        </button>
      </nav>
    </div>
  )
}
