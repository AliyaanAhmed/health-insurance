import { formatAed, formatPercent } from '../../../../../lib/formatters'
import { benefitOptions, getPlan, planRateFactors } from '../../../../../data/planCatalog'
import type { QuoteCategory } from '../../../../../model/types'
import { ChoiceDropdown } from '../../../../../components/shared/ChoiceDropdown/ChoiceDropdown'
import { Toggle } from '../../../../../components/ui/Fields'

export function BenefitsEditor({
  category,
  onBenefit,
  onRider,
}: {
  category: QuoteCategory
  onBenefit: (key: string, value: string) => void
  onRider: (key: string, enabled: boolean) => void
}) {
  const plan = getPlan(category.planId)
  const planFacts = [
    ['Scope', plan?.scope],
    ['Annual limit', plan ? formatAed(plan.aal, { dp: 0 }) : '—'],
    ['Network', plan?.network],
    ['Room', plan?.room],
  ]
  return (
    <>
      <dl className="pricing-facts" aria-label="Fixed by plan">
        {planFacts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || '—'}</dd>
          </div>
        ))}
      </dl>
      <div className="pricing-benefits-grid">
        {benefitOptions.map((benefit) => {
          const value = category.benefits[benefit.id] || benefit.def
          const load = benefit.options.find((option) => option.v === value)?.load ?? 0
          return (
            <div className="pricing-benefit" key={benefit.id}>
              <ChoiceDropdown
                label={benefit.name}
                value={value}
                options={benefit.options.map((option) => option.v)}
                onChange={(next) => onBenefit(benefit.id, next)}
              />
              <span className="pricing-impact">
                {load > 0 ? '+' : ''}
                {formatPercent(load, 1)}
              </span>
            </div>
          )
        })}
      </div>
      <section className="pricing-riders">
        <h3>Optional riders</h3>
        <div className="pricing-benefits-grid">
          {planRateFactors.map((rider) => (
            <div className="pricing-rider" key={rider.id}>
              <Toggle
                label={rider.name}
                checked={!!category.optional?.[rider.id]}
                onChange={(enabled) => onRider(rider.id, enabled)}
              />
              <span>+{formatPercent(rider.load, 1)}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
