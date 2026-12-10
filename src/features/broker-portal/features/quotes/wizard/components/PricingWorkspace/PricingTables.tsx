import { formatAed, formatNumber } from '../../../../../lib/formatters'
import type { QuoteDraft } from '../../../../../model/types'
import { memberPricingGroups, type QuotePricing as Pricing } from '../../../model/memberPricing'
export function ContributionBreakdown({
  pricing,
  draft,
  letter,
}: {
  pricing: Pricing
  draft: Partial<Pick<QuoteDraft, 'dependantContribution'>>
  letter: string
}) {
  const s = memberPricingGroups(pricing, draft.dependantContribution, letter).map(
    ({ group, count, ...costs }) => ({ g: group, n: count, ...costs }),
  )
  const i = s.reduce(
    (l, c) => ({
      n: l.n + c.n,
      annual: l.annual + c.annual,
      employer: l.employer + c.employer,
      employee: l.employee + c.employee,
    }),
    { n: 0, annual: 0, employer: 0, employee: 0 },
  )
  return (
    <div
      className="overflow-x-auto pricing-data-scroll"
      tabIndex={0}
      role="region"
      aria-label="Premiums by member group"
    >
      <table className="w-full">
        <thead>
          <tr>
            {[
              'Member group',
              '# Enrolled',
              'Avg rate per member',
              'Monthly premium',
              'Annual premium',
              'Employer cost (annual)',
              'Employee cost (annual)',
            ].map((l, c) => (
              <th key={l} className={`wf-th ${c ? 'text-end' : ''}`}>
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {s.map((l) => (
            <tr key={l.g}>
              <td className="wf-td">{l.g}</td>
              <td className="wf-td num">{formatNumber(l.n)}</td>
              <td className="wf-td num">{formatAed(l.rate)}</td>
              <td className="wf-td num">{formatAed(l.annual / 12)}</td>
              <td className="wf-td num">{formatAed(l.annual)}</td>
              <td className="wf-td num">{formatAed(l.employer)}</td>
              <td className="wf-td num">{formatAed(l.employee)}</td>
            </tr>
          ))}
          <tr className="bg-wf-50 font-semibold">
            <td className="wf-td">{'Total (premium)'}</td>
            <td className="wf-td num">{formatNumber(i.n)}</td>
            <td className="wf-td" />
            <td className="wf-td num">{formatAed(i.annual / 12)}</td>
            <td className="wf-td num">{formatAed(i.annual)}</td>
            <td className="wf-td num">{formatAed(i.employer)}</td>
            <td className="wf-td num">{formatAed(i.employee)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
export function PricingBreakdown({ pricing }: { pricing: Pricing }) {
  const t = [
    'Employee · Male',
    'Employee · Single Female',
    'Employee · Married Female',
    'Dependant · Male',
    'Dependant · Single Female',
    'Dependant · Married Female',
  ]
  const r = Object.keys(pricing.rateTable).sort((a, s) => parseInt(a, 10) - parseInt(s, 10))
  return (
    <div
      className="overflow-x-auto pricing-data-scroll"
      tabIndex={0}
      role="region"
      aria-label="Premium rates by age band"
    >
      <table className="w-full text-caption">
        <thead>
          <tr>
            <th className="wf-th">{'Age band'}</th>
            {t.map((a) => (
              <th key={a} className="wf-th text-end">
                {a}
                <br />
                <span className="font-normal text-muted">{'members · premium'}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {r.map((a) => (
            <tr key={a}>
              <td className="wf-td">{a}</td>
              {t.map((s) => {
                const i = pricing.rateTable[a][s]
                return (
                  <td key={s} className="wf-td num">
                    {i ? `${i.count} · ${formatAed(i.premium, { dp: 0 })}` : '—'}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
