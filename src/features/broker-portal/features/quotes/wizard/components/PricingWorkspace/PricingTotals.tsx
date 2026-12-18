import { defaultFees, pricingFactors } from '../../../../../data/planCatalog'
import { formatAed, formatPercent } from '../../../../../lib/formatters'
import type { QuoteDraft } from '../../../../../model/types'
import { memberPricingGroups, type QuotePricing } from '../../../model/memberPricing'

export function PricingTotals({
  pricing,
  draft,
  category,
}: {
  pricing: QuotePricing
  draft: QuoteDraft
  category: string
}) {
  const groups = memberPricingGroups(pricing, draft.dependantContribution, category)
  const lives = groups.reduce((total, group) => total + group.count, 0)
  return (
    <section className="pricing-surface pricing-totals" aria-label="Pricing breakdown">
      <header className="pricing-card-heading">
        <h2>Pricing Breakdown</h2>
        <span>
          Category {category} · {lives} lives
        </span>
      </header>
      <div
        className="pricing-table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Annual premium by member group"
      >
        <table className="pricing-member-table">
          <thead>
            <tr>
              <th scope="col">Group</th>
              <th scope="col">Lives</th>
              <th scope="col">Annual</th>
              <th scope="col">Employer</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <tr key={group.group}>
                <th scope="row">{group.group}</th>
                <td>{group.count}</td>
                <td>{formatAed(group.annual, { dp: 0 })}</td>
                <td>{formatAed(group.employer, { dp: 0 })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="pricing-total-lines" aria-label="Quote totals for all categories">
        <div>
          <dt>Medical premium · all categories</dt>
          <dd>{formatAed(pricing.premium)}</dd>
        </div>
        <div>
          <dt>
            Basmah / ICP fee ({pricing.members} × AED {pricingFactors})
          </dt>
          <dd>{formatAed(pricing.icpFee)}</dd>
        </div>
        <div>
          <dt>VAT {formatPercent(defaultFees)} on premium + fee</dt>
          <dd>{formatAed(pricing.vat)}</dd>
        </div>
        <div className="pricing-grand-total">
          <dt>Total annual</dt>
          <dd>{formatAed(pricing.total)}</dd>
        </div>
        <div>
          <dt>Monthly equivalent</dt>
          <dd>{formatAed(pricing.monthly)}</dd>
        </div>
      </dl>
    </section>
  )
}
