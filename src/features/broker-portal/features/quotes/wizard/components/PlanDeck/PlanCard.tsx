import type { AnimationEventHandler, ReactNode } from 'react'
import { formatTpa } from '../../../../../data/planCatalog'

export type PlanCardPlan = {
  name: string
  tpa?: string
  tpaLabel?: string
  tier?: string
}

export function PlanCard({
  plan,
  badges,
  description,
  specs,
  footer,
  selected = false,
  highlighted = false,
  onAnimationEnd,
}: {
  plan: PlanCardPlan
  badges?: ReactNode
  description?: ReactNode
  specs?: readonly (readonly [string, ReactNode])[]
  footer?: ReactNode
  selected?: boolean
  highlighted?: boolean
  onAnimationEnd?: AnimationEventHandler<HTMLElement>
}) {
  const tpaLabel = plan.tpaLabel ?? formatTpa(plan.tpa)
  return (
    <article
      className="plan-surface plan-card"
      data-selected={selected}
      data-highlighted={highlighted}
      onAnimationEnd={onAnimationEnd}
      aria-label={`${tpaLabel} ${plan.name}`}
    >
      <header>
        <span className="plan-badge">{tpaLabel}</span>
        {badges}
        {plan.tier && <span className="plan-tier-badge">{plan.tier}</span>}
      </header>
      <div>
        <h3>{plan.name}</h3>
        {description && <p className="plan-muted">{description}</p>}
      </div>
      {specs && specs.length > 0 && (
        <dl className="plan-card-specs">
          {specs.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {footer && <footer>{footer}</footer>}
    </article>
  )
}
