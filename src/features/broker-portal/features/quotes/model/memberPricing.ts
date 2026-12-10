import type { calculatePricing } from '../../../model/pricing'
import type { QuoteDraft } from '../../../model/types'

export type QuotePricing = ReturnType<typeof calculatePricing>

export function memberPricingGroups(
  pricing: QuotePricing,
  contribution: QuoteDraft['dependantContribution'] | undefined,
  category?: string,
) {
  const { mode, value } = contribution ?? { mode: '%', value: 0 }
  const share = Math.max(0, value)
  const rows = pricing.memberRows.filter((member) => !category || member.category === category)
  return ['Employees', 'Spouses', 'Children'].map((group) => {
    const members = rows.filter(
      ({ relation }) =>
        (relation === 'Employee' ? 'Employees' : relation === 'Spouse' ? 'Spouses' : 'Children') ===
        group,
    )
    const annual = members.reduce((total, member) => total + member.premium, 0)
    const employee =
      group === 'Employees'
        ? 0
        : mode === '%'
          ? (annual * Math.min(100, share)) / 100
          : members.reduce((total, member) => total + Math.min(member.premium, share), 0)
    return {
      group,
      count: members.length,
      annual,
      rate: members.length ? annual / members.length : 0,
      employer: annual - employee,
      employee,
    }
  })
}
