import {
  baseRate as emirateFactors,
  benefitOptions,
  commissionOptions as mafAgeThreshold,
  defaultFees as vatRate,
  extraBenefits as ageRateBands,
  getPlan,
  getVolumeDiscount,
  industryFactors,
  minimumMembers as mafGroupThreshold,
  planRateFactors as optionalBenefits,
  pricingFactors as feePerMember,
  rates as genderFactors,
} from '../data/planCatalog'
import { ageOn, parseDateOfBirth } from '../lib/formatters'
import { pricingGender } from './census'
import type { CensusMember, PricingDraft, QuoteCategory } from './types'

function benefitLoad(
  selectedBenefits: QuoteCategory['benefits'] = {},
  selectedOptions: QuoteCategory['optional'] = {},
) {
  let load = 0
  for (const benefit of benefitOptions) {
    const option = benefit.options.find((item) => item.v === selectedBenefits[benefit.id])
    load += option?.load ?? 0
  }
  for (const option of optionalBenefits) {
    if (selectedOptions[option.id]) load += option.load
  }
  return load
}

type MemberRate = CensusMember & {
  age: number
  band: string
  cls: ReturnType<typeof pricingGender>
  role: 'Employee' | 'Dependant'
  rate: number
  premium: number
  maf: boolean
}
type RateTable = Record<string, Record<string, { count: number; premium: number }>>

export function calculatePricing(draft: PricingDraft, census: readonly CensusMember[]) {
  const eligibleMembers = census.filter((member) => parseDateOfBirth(member.dob))
  const memberCount = eligibleMembers.length
  const volumeFactor = getVolumeDiscount(memberCount)
  const industryFactor = industryFactors[draft.industry as keyof typeof industryFactors] ?? 1
  const mafAll = memberCount < mafGroupThreshold
  const rateTable: RateTable = {}
  const memberRows: MemberRate[] = []

  const categories = (draft.categories || []).map((category) => {
    const plan = getPlan(category.planId)
    const members = eligibleMembers.filter((member) => member.category === category.letter)
    const load = benefitLoad(category.benefits, category.optional)
    let base = 0

    for (const member of members) {
      const age = ageOn(parseDateOfBirth(member.dob), draft.startDate)
      const ageBand =
        ageRateBands.find((band) => age >= band.from && age <= band.to) ??
        ageRateBands[ageRateBands.length - 1]
      const gender = pricingGender(member)
      const role = member.relation === 'Employee' ? 'Employee' : 'Dependant'
      const rate = plan
        ? ageBand.rate *
          genderFactors[gender] *
          plan.factor *
          (emirateFactors[category.emirate as keyof typeof emirateFactors] ?? 1) *
          industryFactor *
          volumeFactor
        : 0
      const premium = rate * (1 + load)
      base += rate

      const bandTotals = (rateTable[ageBand.band] ??= {})
      const groupTotals = (bandTotals[`${role} · ${gender}`] ??= { count: 0, premium: 0 })
      groupTotals.count += 1
      groupTotals.premium += premium
      memberRows.push({
        ...member,
        age,
        band: ageBand.band,
        cls: gender,
        role,
        rate,
        premium,
        maf: mafAll || age > mafAgeThreshold,
      })
    }

    const loadings = base * load
    return {
      letter: category.letter,
      plan,
      emirate: category.emirate,
      members: members.length,
      base,
      loadings,
      premium: base + loadings,
      load,
      hsb: members.filter((member) => member.memberType === 'HSB').length,
      lsb: members.filter((member) => member.memberType === 'LSB').length,
    }
  })

  const premium = categories.reduce((total, category) => total + category.premium, 0)
  const icpFee = feePerMember * memberCount
  const vat = vatRate * (premium + icpFee)
  const total = premium + icpFee + vat
  const commissionRate = Number(draft.commissionPct ?? 10) / 100

  return {
    members: memberCount,
    categories,
    premium,
    icpFee,
    vat,
    total,
    monthly: total / 12,
    factors: { groupSize: volumeFactor, industry: industryFactor, mafAll },
    mafCount: memberRows.filter((member) => member.maf).length,
    memberRows,
    rateTable,
    commission: categories.map(({ letter }) => ({
      letter,
      hsb: commissionRate,
      lsb: commissionRate / 2,
    })),
  }
}
