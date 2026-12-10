import { baseRate, getPlan, industryFactors } from '../../../../../data/planCatalog'
import { Alert } from '../../../../../components/ui/Feedback'
import { Card, Disclosure } from '../../../../../components/ui/PageLayout'
import type { QuoteCategory, QuoteDraft } from '../../../../../model/types'
import type { QuotePricing } from '../../../model/memberPricing'
import { PricingBreakdown } from './PricingTables'

export function PricingRates({
  draft,
  category: d,
  pricing: m,
}: {
  draft: QuoteDraft
  category: QuoteCategory
  pricing: QuotePricing
}) {
  const u = getPlan(d.planId)
  return (
    <div className="pricing-pane-stack">
      <Card title="Rating factors" subtitle="Read only · set by the insurer’s rating engine">
        <dl className="pricing-facts pricing-rating-facts">
          <div>
            <dt className="text-caption text-muted">
              {'Area factor ('}
              {d.emirate}
              {')'}
            </dt>
            <dd className="font-medium">
              {'× '}
              {(baseRate[d.emirate as keyof typeof baseRate] ?? 1).toFixed(2)}
            </dd>
          </div>
          <div>
            <dt className="text-caption text-muted">
              {'Industry factor ('}
              {draft.industry || '—'}
              {')'}
            </dt>
            <dd className="font-medium">
              {'× '}
              {(industryFactors[draft.industry as keyof typeof industryFactors] ?? 1).toFixed(2)}
            </dd>
          </div>
          <div>
            <dt className="text-caption text-muted">
              {'Group size factor ('}
              {m.members}
              {' lives)'}
            </dt>
            <dd className="font-medium">
              {'× '}
              {m.factors.groupSize.toFixed(2)}
            </dd>
          </div>
          <div>
            <dt className="text-caption text-muted">{'Age factor'}</dt>
            <dd className="font-medium">{'By age band (see rate table)'}</dd>
          </div>
          <div>
            <dt className="text-caption text-muted">
              {'Plan factor ('}
              {(u == null ? undefined : u.name) ?? '—'}
              {')'}
            </dt>
            <dd className="font-medium">
              {'× '}
              {((u == null ? undefined : u.factor) ?? 0).toFixed(2)}
            </dd>
          </div>
          <div>
            <dt className="text-caption text-muted">{'MAF required'}</dt>
            <dd className="font-medium">
              {m.mafCount}
              {' member'}
              {m.mafCount === 1 ? '' : 's'}
            </dd>
          </div>
        </dl>
      </Card>
      <Disclosure title="Premium rate table by age band" defaultOpen>
        <PricingBreakdown pricing={m} />
      </Disclosure>
      <Alert type="warning" title="Indicative pricing">
        {
          'Premiums are indicative and based on the census provided. They are confirmed only after medical application forms (where required) and underwriting review. Sample rates are used in this wireframe.'
        }
      </Alert>
    </div>
  )
}
