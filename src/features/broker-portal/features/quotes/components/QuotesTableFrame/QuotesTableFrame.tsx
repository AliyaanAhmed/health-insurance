import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '../../../../components/icons'
import styles from './styles/table.css?inline'

export function QuotesTableFrame({ children }: { children: ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [hasOverflow, setHasOverflow] = useState(false)

  const updateOverflow = useCallback(() => {
    const element = scrollRef.current
    if (element) setHasOverflow(element.scrollWidth > element.clientWidth + 2)
  }, [])

  useEffect(() => {
    const element = scrollRef.current
    if (!element) return
    updateOverflow()
    const observer = new ResizeObserver(updateOverflow)
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    window.addEventListener('resize', updateOverflow)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateOverflow)
    }
  }, [updateOverflow, children])

  const slide = (direction: -1 | 1) => {
    const element = scrollRef.current
    if (!element) return
    const rtl = getComputedStyle(element).direction === 'rtl'
    element.scrollBy({ left: direction * (rtl ? -1 : 1) * Math.max(280, element.clientWidth * 0.7), behavior: 'smooth' })
  }

  return (
    <section className="quote-table-frame" aria-label="Quotes table">
      <style>{styles}</style>
      {hasOverflow && (
        <div className="quote-table-scroll-controls" aria-label="Table scrolling controls">
          <button type="button" onClick={() => slide(-1)} aria-label="Scroll table left">
            <ChevronLeftIcon aria-hidden />
          </button>
          <button type="button" onClick={() => slide(1)} aria-label="Scroll table right">
            <ChevronRightIcon aria-hidden />
          </button>
        </div>
      )}
      <div ref={scrollRef} className="quote-table-scroll" tabIndex={0} aria-label="Scrollable quotes table">
        {children}
      </div>
    </section>
  )
}
