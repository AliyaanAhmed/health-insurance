import { emirates, formatTpa, planTiers, plans } from '../../../data/planCatalog'
import { optionalBenefitPlans, quoteAddOns } from '../../../data/optionalPlans'
import { formatAed } from '../../../lib/formatters'
import { parseCensusCsv } from '../../quotes/model/censusImport'

export const planLines = ['Medical', 'Dental', 'Optical', 'Group life'] as const
export type PlanLine = (typeof planLines)[number]

export type LibraryPlan = {
  id: string
  line: PlanLine
  name: string
  tpa: string
  tpaLabel: string
  tier: string
  network: string
  aal: number
  scope: string
  room: string
  opDeductible: string
  emirates: string[]
  priceLabel?: string
}

export type CustomPlan = LibraryPlan
export type UploadedPlan = { plan: CustomPlan; fileName: string }

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const aedFrom = (value: string) =>
  Number(value.match(/AED\s*([\d,]+)/i)?.[1]?.replaceAll(',', '') ?? 0)

const copayFrom = (value: string) => {
  const copay = value.match(/(\d+)\s*%\s*co-?pay/i)
  return copay ? `${copay[1]}% co-pay` : '—'
}

const addonPlan = (
  line: PlanLine,
  index: number,
  option: { name: string; v: string },
  tier: string,
): LibraryPlan => ({
  id: `${line.toLowerCase().replace(/\s+/g, '-')}-${index}`,
  line,
  name: option.name,
  tpa: 'addon',
  tpaLabel: `${line} add-on`,
  tier,
  network: line === 'Group life' ? 'Underwriting' : `${line} provider network`,
  aal: aedFrom(option.v),
  scope: line === 'Group life' ? 'Worldwide 24/7' : 'UAE only',
  room: '—',
  opDeductible: line === 'Group life' ? '—' : copayFrom(option.v),
  emirates: [...emirates],
  priceLabel: option.v,
})

/**
 * All plans that can be compared in the library, including the optional
 * Dental, Optical and Group life lines that share the same card design.
 */
export const libraryPlans: LibraryPlan[] = [
  ...plans.map((plan) => ({
    id: plan.id,
    line: 'Medical' as const,
    name: plan.name,
    tpa: plan.tpa,
    tpaLabel: formatTpa(plan.tpa),
    tier: plan.tier,
    network: plan.network,
    aal: plan.aal,
    scope: plan.scope,
    room: plan.room,
    opDeductible: plan.opDeductible,
    emirates: plan.emirates,
  })),
  ...optionalBenefitPlans.Dental.plans.map((option, index) =>
    addonPlan(
      'Dental',
      index,
      option,
      ['Essential', 'Enhanced', 'Comprehensive'][index] ?? 'Enhanced',
    ),
  ),
  ...optionalBenefitPlans.Optical.plans.map((option, index) =>
    addonPlan('Optical', index, option, ['Essential', 'Enhanced'][index] ?? 'Enhanced'),
  ),
  ...quoteAddOns.map((option, index) =>
    addonPlan('Group life', index, option, ['Essential', 'Enhanced'][index] ?? 'Enhanced'),
  ),
]

export const customPlanColumns = [
  'Line',
  'Plan Name',
  'TPA',
  'Tier',
  'Network',
  'Annual Limit',
  'Scope',
  'Room',
  'OP Deductible',
  'Emirates',
]
export const customPlanTemplateFileName = 'custom-plan-template.csv'
export const customPlanTemplateCsv = [
  customPlanColumns.join(','),
  'Medical,My Custom Plan,nextcare,Enhanced,My provider network,1000000,UAE only,Semi-private,20% max AED 75,Dubai; Abu Dhabi',
].join('\n')

const columnAliases: Record<string, string[]> = {
  line: ['line', 'line of coverage', 'plan line', 'coverage'],
  name: ['plan name', 'name', 'plan'],
  tpa: ['tpa', 'provider', 'insurer', 'insurance company'],
  tier: ['tier', 'plan tier', 'plan type'],
  network: ['network', 'medical network', 'provider network'],
  aal: ['annual limit', 'aal', 'annual limit aed', 'limit'],
  scope: ['scope', 'territorial scope', 'coverage scope'],
  room: ['room', 'room type'],
  opDeductible: ['op deductible', 'deductible', 'co pay', 'copay'],
  emirates: ['emirates', 'emirate', 'emirates covered', 'available in'],
}

const headerIndexes = (headers: string[]) => {
  const indexes: Record<string, number> = {}
  headers.forEach((header, index) => {
    const name = normalize(header)
    const key = Object.keys(columnAliases).find(
      (field) => normalize(field) === name || columnAliases[field].includes(name),
    )
    if (key && indexes[key] === undefined) indexes[key] = index
  })
  return indexes
}

const lineFrom = (value: string): PlanLine | null => {
  const name = normalize(value)
  if (!name) return null
  if (name.includes('dental')) return 'Dental'
  if (name.includes('optical') || name.includes('vision')) return 'Optical'
  if (name.includes('life') || name.includes('death')) return 'Group life'
  if (name.includes('medical') || name.includes('health')) return 'Medical'
  return null
}

const parseEmirates = (value: string) => {
  if (!value) return [...emirates]
  const found = value
    .split(/[;|]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .flatMap((item) => emirates.filter((emirate) => normalize(emirate) === normalize(item)))
  return found.length ? [...new Set(found)] : [...emirates]
}

const parseTpa = (value: string) => {
  const match = planTiers.find(
    (tier) => normalize(tier.id) === normalize(value) || normalize(tier.name) === normalize(value),
  )
  return match
    ? { tpa: match.id, tpaLabel: match.name }
    : { tpa: value || 'custom', tpaLabel: value || 'Custom provider' }
}

export function parseCustomPlanCsv(text: string): CustomPlan[] {
  const rows = parseCensusCsv(text)
  if (rows.length < 2) throw new Error('Add a header row and at least one custom plan.')
  const [headers, ...data] = rows
  const indexes = headerIndexes(headers)
  if (indexes.name === undefined) throw new Error('The CSV needs a “Plan Name” column.')
  return data.map((row, index) => parsePlanRow(row, indexes, index + 2))
}

function parsePlanRow(row: string[], indexes: Record<string, number>, rowNumber: number): CustomPlan {
  const value = (field: string) => {
    const index = indexes[field]
    return index === undefined ? '' : (row[index] ?? '').trim()
  }
  const name = value('name')
  if (!name) throw new Error(`Row ${rowNumber} needs a plan name.`)

  const line = lineFrom(value('line')) ?? lineFrom(name) ?? 'Medical'
  const { tpa, tpaLabel } = parseTpa(value('tpa'))
  const aalText = value('aal').replace(/[^\d.]/g, '')
  const aal = aalText ? Number(aalText) : 0
  if (!Number.isFinite(aal)) throw new Error(`The annual limit in row ${rowNumber} must be a number.`)

  return {
    id: `custom-${crypto.randomUUID()}`,
    line,
    name,
    tpa,
    tpaLabel,
    tier: value('tier') || 'Enhanced',
    network: value('network') || 'Custom network',
    aal,
    scope: value('scope') || 'UAE only',
    room: value('room') || '—',
    opDeductible: value('opDeductible') || '—',
    emirates: parseEmirates(value('emirates')),
    priceLabel: value('aal') || undefined,
  }
}

const tierRank = (value: string) => {
  const rank = ['basic', 'essential', 'enhanced', 'comprehensive', 'premium'].indexOf(
    normalize(value),
  )
  return rank === -1 ? 2 : rank
}

export type PlanRecommendation = {
  plan: LibraryPlan
  score: number
  reasons: string[]
}

export function recommendPlans(custom: CustomPlan, limit = 3): PlanRecommendation[] {
  const customNetwork = normalize(custom.network)
  return libraryPlans
    .filter((plan) => plan.line === custom.line && plan.id !== custom.id)
    .map((plan) => {
      const reasons: string[] = []
      let score = 0

      if (normalize(plan.tier) === normalize(custom.tier)) {
        score += 3
        reasons.push(`Same ${plan.tier} tier`)
      } else if (tierRank(plan.tier) === tierRank(custom.tier)) {
        score += 1
        reasons.push('Similar tier')
      }

      if (custom.aal > 0 && plan.aal > 0) {
        const ratio = Math.min(custom.aal, plan.aal) / Math.max(custom.aal, plan.aal)
        score += ratio * 4
        if (ratio >= 0.8) reasons.push(`Close to ${formatAed(custom.aal, { dp: 0 })} annual limit`)
      }

      const sharedEmirates = custom.emirates.filter((emirate) => plan.emirates.includes(emirate))
      if (sharedEmirates.length) {
        score += Math.min(1.5, sharedEmirates.length * 0.5)
        reasons.push(`Available in ${sharedEmirates.join(', ')}`)
      }

      if (custom.scope && plan.scope && normalize(custom.scope) === normalize(plan.scope)) {
        score += 1
        reasons.push('Same territorial scope')
      }

      if (custom.room && plan.room && normalize(custom.room) === normalize(plan.room)) {
        score += 0.5
      }

      if (custom.tpa && plan.tpa && custom.tpa === plan.tpa) {
        score += 1
        reasons.push('Same TPA')
      }

      if (customNetwork && normalize(plan.network).includes(customNetwork)) {
        score += 1.5
        reasons.push('Matches your network')
      }

      if (!reasons.length) reasons.push(`Another ${plan.line.toLowerCase()} option`)
      return { plan, score, reasons: reasons.slice(0, 2) }
    })
    .sort((a, b) => b.score - a.score || b.plan.aal - a.plan.aal)
    .slice(0, limit)
}

export const planSpecs = (plan: LibraryPlan): [string, string][] => [
  ['Line', plan.line],
  ['Network', plan.network || '—'],
  [
    plan.line === 'Group life' ? 'Benefit' : 'Annual limit',
    plan.line === 'Group life'
      ? (plan.priceLabel ?? '—')
      : plan.aal
        ? formatAed(plan.aal, { dp: 0 })
        : '—',
  ],
  ['Scope', plan.scope || '—'],
  ['Room', plan.room || '—'],
  ['OP deductible', plan.opDeductible || '—'],
  ['Available in', plan.emirates.join(', ') || '—'],
]
