import type { ReactNode } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, LayersIcon, LayoutGridIcon } from '../../../../../components/icons'
import { formatTpa, type plans } from '../../../../../data/planCatalog'

type Plan = (typeof plans)[number]
export const plansPerPair = 2

export function PlanDeck({
  plans, page, direction, view, onPage, onView, renderPlan,
}: {
  plans: Plan[]
  page: number
  direction: 'next' | 'previous'
  view: 'deck' | 'grid'
  onPage: (page: number) => void
  onView: (view: 'deck' | 'grid') => void
  renderPlan: (plan: Plan) => ReactNode
}) {
  const pageCount = Math.ceil(plans.length / plansPerPair)
  const currentPage = Math.min(page, Math.max(0, pageCount - 1))
  const deck = view === 'deck'
  const start = deck ? currentPage * plansPerPair : 0
  const visible = deck ? plans.slice(start, start + plansPerPair) : plans
  const providers = [...new Set(visible.map((plan) => formatTpa(plan.tpa)))].join(' & ')

  return (
    <section className="plan-deck" aria-label="Available medical plans">
      <header className="plan-deck-toolbar plan-surface">
        <div className="plan-deck-heading">
          <span className="plan-deck-icon"><LayersIcon aria-hidden /></span>
          <div aria-live="polite">
            <strong>{deck ? `${providers} · Pair ${currentPage + 1} of ${pageCount}` : 'All matching plans'}</strong>
            <small>Showing {start + 1}–{start + visible.length} of {plans.length} plans</small>
          </div>
        </div>
        <div className="plan-deck-controls">
          {deck && pageCount > 1 && (
            <>
              <div className="plan-deck-dots" role="group" aria-label="Plan pairs">
                {Array.from({ length: pageCount }, (_, index) => (
                  <button key={index} type="button" aria-label={`Show plan pair ${index + 1}`}
                    aria-current={index === currentPage ? 'page' : undefined} onClick={() => onPage(index)} />
                ))}
              </div>
              <button className="plan-deck-arrow" type="button" aria-label="Previous plan pair" disabled={currentPage === 0} onClick={() => onPage(currentPage - 1)}>
                <ChevronLeftIcon aria-hidden />
              </button>
              <button className="plan-deck-arrow" type="button" aria-label="Next plan pair" disabled={currentPage >= pageCount - 1} onClick={() => onPage(currentPage + 1)}>
                <ChevronRightIcon aria-hidden />
              </button>
            </>
          )}
          <div className="plan-deck-modes" role="group" aria-label="Plan layout">
            <button type="button" aria-pressed={deck} onClick={() => onView('deck')}><LayersIcon aria-hidden /> Deck</button>
            <button type="button" aria-pressed={!deck} onClick={() => onView('grid')}><LayoutGridIcon aria-hidden /> All ({plans.length})</button>
          </div>
        </div>
      </header>
        <div key={deck ? visible.map((plan) => plan.id).join(':') : 'all'} className="plan-deck-grid" data-direction={deck ? direction : undefined}>
          {visible.map(renderPlan)}
        </div>
    </section>
  )
}

