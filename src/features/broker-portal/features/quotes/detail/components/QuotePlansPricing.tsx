import type { BrokerQuote } from '../../../../state/BrokerProvider'
import { useState } from 'react'
import { Tabs } from '../../../../components/ui/Navigation'
import { EmptyState } from '../../../../components/ui/Feedback'
import { Card, Disclosure } from '../../../../components/ui/PageLayout'
import { benefitOptions, getPlan } from '../../../../data/planCatalog'
import { formatAed } from '../../../../lib/formatters'
import { ContributionBreakdown, PricingBreakdown } from '../../wizard/PricingStep'
import { QuotePremium } from './QuotePremium'
import { QuotePlanRegister } from '../../components/QuotePlanRegister'

export function QuotePlansPricing({ quote }: { quote: BrokerQuote }) {
  const pricing = quote.pricing
  const [categoryLetter, setCategoryLetter] = useState(quote.categories[0]?.letter ?? '')
  const category =
    quote.categories.find(({ letter }) => letter === categoryLetter) ?? quote.categories[0]
  const plan = getPlan(category?.planId)
  return (
    <div className="space-y-6">
      {pricing && category ? (
        <>
          <Tabs
            label="Category"
            value={category.letter}
            onChange={setCategoryLetter}
            tabs={quote.categories.map(({ letter, planId }) => ({
              id: letter,
              label: `Category ${letter} · ${getPlan(planId)?.name ?? '—'}`,
            }))}
          />
          <div className="quote-plan-pricing-grid">
            <Card title="Benefits" bodyClass="p-0">
              <table className="w-full text-caption">
                <tbody>
                  {plan &&
                    [
                      ['Network', plan.network],
                      ['Annual limit', formatAed(plan.aal, { dp: 0 })],
                      ['Scope', plan.scope],
                      ['Room', plan.room],
                    ].map(([J, he]) => (
                      <tr key={J}>
                        <td className="wf-td text-muted">{J}</td>
                        <td className="wf-td">{he}</td>
                      </tr>
                    ))}
                  {benefitOptions.map((benefit) => (
                    <tr key={benefit.id}>
                      <td className="wf-td text-muted">{benefit.name}</td>
                      <td className="wf-td">{category.benefits[benefit.id] ?? benefit.def}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
            <div className="quote-premium-rail">
              <Card title="Pricing by member group" bodyClass="p-0">
                <ContributionBreakdown pricing={pricing} draft={quote} letter={category.letter} />
              </Card>
              <Disclosure title="Premium rate table by age band">
                <PricingBreakdown pricing={pricing} />
              </Disclosure>
              <QuotePremium pricing={pricing} />
            </div>
          </div>
        </>
      ) : (
        <EmptyState title="Not priced yet" body="Choose plans and benefits to price this quote." />
      )}
      {quote.planSnapshot && (
        <QuotePlanRegister snapshot={quote.planSnapshot} uploads={quote.uploadedPlans} />
      )}
    </div>
  )
}
