import type { ReactNode } from 'react'
import { ChevronLeftIcon as ChevronLeft, ChevronRightIcon as ChevronRight } from '../../icons'
import styles from './styles/directory.css?inline'
import dropdownStyles from '../../../features/quotes/components/QuoteFilterSelect/styles/dropdown.css?inline'

export function DirectoryStyles() {
  return <style>{styles + dropdownStyles}</style>
}
export function DirectoryTabs({
  items,
  value,
  onChange,
}: {
  items: { id: string; label: string; count: number }[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="directory-tabs" role="group" aria-label="Filter results">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={value === item.id}
          onClick={() => onChange(item.id)}
        >
          <span className="directory-tab-label">{item.label}</span>
          <span className="directory-tab-count">{item.count}</span>
        </button>
      ))}
    </div>
  )
}
export function DirectoryPagination({
  page,
  total,
  onPage,
  noun,
}: {
  page: number
  total: number
  onPage: (page: number) => void
  noun: string
}) {
  const count = Math.max(1, Math.ceil(total / 8))
  const current = Math.min(page, count)
  return (
    <footer className="directory-pagination">
      <span role="status">
        Showing {total ? (current - 1) * 8 + 1 : 0}–{Math.min(current * 8, total)} of {total} {noun}
      </span>
      <nav aria-label={`${noun} pagination`}>
        <button disabled={current === 1} onClick={() => onPage(current - 1)}>
          <ChevronLeft aria-hidden />
          Prev
        </button>
        {Array.from({ length: count }, (_, index) => index + 1)
          .filter((n) => n === 1 || n === count || Math.abs(n - current) < 2)
          .map((n) => (
            <button
              key={n}
              aria-current={n === current ? 'page' : undefined}
              onClick={() => onPage(n)}
            >
              {n}
            </button>
          ))}
        <button disabled={current === count} onClick={() => onPage(current + 1)}>
          Next
          <ChevronRight aria-hidden />
        </button>
      </nav>
    </footer>
  )
}
export function DirectoryColumn({ children, icon }: { children: ReactNode; icon: ReactNode }) {
  return (
    <span className="directory-column-label">
      {icon}
      {children}
    </span>
  )
}
