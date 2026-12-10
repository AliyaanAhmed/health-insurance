import { BanknoteIcon, PercentIcon } from '../../../../../components/icons'
import { formatAed, formatPercent } from '../../../../../lib/formatters'
import { TextInput } from '../../../../../components/ui/Fields'
import { Card, RadioCards } from '../../../../../components/ui/PageLayout'
import type { QuoteDraft, UpdateQuoteDraft } from '../../../../../model/types'
import type { QuotePricing } from '../../../model/memberPricing'
import { ContributionBreakdown } from './PricingTables'

export function PricingContributions({
  draft,
  pricing: m,
  letter,
  update,
}: {
  draft: QuoteDraft
  pricing: QuotePricing
  letter: string
  update: UpdateQuoteDraft
}) {
  const k = draft.dependantContribution ?? { mode: '%', value: 0 }
  return (
    <div className="pricing-pane-stack">
      <Card
        title="Contributions and commission"
        subtitle="Employers must cover employees in full; dependants’ cost can be shared"
      >
        <div className="pricing-contribution-grid">
          <div className="space-y-3">
            <p className="wf-label">{'Employee share of dependants’ premium'}</p>
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-full">
                <RadioCards
                  label="Contribution type"
                  compact
                  value={k.mode}
                  onChange={(E) => update({ dependantContribution: { mode: E, value: 0 } })}
                  options={[
                    {
                      value: '%',
                      icon: PercentIcon,
                      title: 'Percentage',
                      description: 'Share of dependants’ premium',
                    },
                    {
                      value: 'AED',
                      icon: BanknoteIcon,
                      title: 'Fixed amount',
                      description: 'AED per dependant per year',
                    },
                  ]}
                />
              </div>
              <TextInput
                label={k.mode === '%' ? 'Percent paid by employee' : 'AED per dependant per year'}
                type="number"
                min={0}
                max={k.mode === '%' ? 100 : undefined}
                className="w-56"
                value={k.value}
                onChange={(E) =>
                  update({
                    dependantContribution: {
                      ...k,
                      value: Math.max(
                        0,
                        Math.min(k.mode === '%' ? 100 : Infinity, Number(E.target.value) || 0),
                      ),
                    },
                  })
                }
              />
            </div>
            <p className="text-caption text-muted">
              {'Employee premium: 100% paid by employer (not editable).'}
            </p>
          </div>
          <div>
            <TextInput
              label="Distributor commission %"
              type="number"
              min={0}
              max={100}
              className="w-56"
              value={draft.commissionPct}
              onChange={(E) =>
                update({ commissionPct: Math.min(100, Math.max(0, Number(E.target.value) || 0)) })
              }
            />
            <div
              className="pricing-data-scroll pricing-commission-scroll"
              tabIndex={0}
              role="region"
              aria-label="Commission by category"
            >
              <table className="w-full text-caption">
                <thead>
                  <tr>
                    <th className="wf-th">{'Category'}</th>
                    <th className="wf-th text-end">{'HSB'}</th>
                    <th className="wf-th text-end">{'LSB'}</th>
                    <th className="wf-th text-end">{'Commission (AED)'}</th>
                  </tr>
                </thead>
                <tbody>
                  {m.categories.map((E) => {
                    const _ = m.commission.find((Q) => Q.letter === E.letter)
                    const R = E.members
                      ? E.premium * ((E.hsb * (_?.hsb ?? 0) + E.lsb * (_?.lsb ?? 0)) / E.members)
                      : 0
                    return (
                      <tr key={E.letter}>
                        <td className="wf-td">{E.letter}</td>
                        <td className="wf-td num">{formatPercent(_?.hsb ?? 0, 1)}</td>
                        <td className="wf-td num">{formatPercent(_?.lsb ?? 0, 1)}</td>
                        <td className="wf-td num">{formatAed(R, { dp: 0 })}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Card>
      <Card
        title={`Pricing by member group · Category ${letter}`}
        bodyClass="p-0"
        subtitle="Annual premium before Basmah fee and VAT"
      >
        <ContributionBreakdown pricing={m} draft={draft} letter={letter} />
      </Card>
    </div>
  )
}
