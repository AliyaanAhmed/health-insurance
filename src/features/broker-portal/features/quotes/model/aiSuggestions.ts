import { summarizeCensus, validateCensus } from '../../../model/census'
import { daysBetween, formatAed, formatDate, formatNumber, parseDateOfBirth, today } from '../../../lib/formatters'
import {
  benefitOptions,
  completedMafStatuses,
  createBenefits,
  defaultMafSections,
  formatTpa,
  getPlan,
  plans,
} from '../../../data/planCatalog'
import { calculatePricing } from '../../../model/pricing'
import { categoryLetters, quoteStatuses } from '../../../data/demoQuotes'
import type { BrokerQuote, MafRecord } from '../../../state/BrokerProvider'
import type { CensusMember, PricingDraft, QuoteDraft } from '../../../model/types'

type Pricing = ReturnType<typeof calculatePricing>
type PricedCensus = PricingDraft & { census: CensusMember[] }
type Member = MafRecord['members'][number]
type Fix = {
  id: string
  rowId: string
  field: keyof CensusMember
  from: string
  to: string
  label: string
  confidence: number
  why: string
}
const roundPercent = (e: number, t: number) => (t ? Math.round((e / t) * 100) : 0)
const censusAliases = [
  'Emp ID',
  'Full Name',
  'Relationship',
  'D.O.B',
  'Sex',
  'Marital',
  'Nationality',
  'Visa Emirate',
  'Cat',
  'Salary Band',
]
export function suggestCensusMapping() {
  const e = [
    'Employee No',
    'Employee name',
    'Relation',
    'Date of birth',
    'Gender',
    'Marital status',
    'Nationality',
    'Visa issuance emirate',
    'Category',
    'Member type (HSB/LSB)',
  ]
  const t = [0.97, 0.99, 0.95, 0.93, 0.96, 0.9, 0.99, 0.94, 0.72, 0.64]
  return censusAliases.map((r, a) => ({
    source: r,
    field: e[a],
    confidence: t[a],
    sample: [
      'E001',
      'Rajesh Kumar',
      'Employee',
      '14-03-1984',
      'Male',
      'Married',
      'INDIA',
      'Dubai',
      'A',
      'HSB',
    ][a],
  }))
}
export const canonicalColumns = [
  'Employee No',
  'Employee name',
  'Relation',
  'Date of birth',
  'Gender',
  'Marital status',
  'Nationality',
  'Visa issuance emirate',
  'Category',
  'Member type (HSB/LSB)',
  'Ignore this column',
]
export function suggestCensusFixes(e: readonly CensusMember[], t: number) {
  const r = validateCensus(e, t)
  const a: Fix[] = []
  e.forEach((c) => {
    const o = r.errors[c.id]
    if (o) {
      if (
        (o.relation && /wife|husband/i.test(c.relation)
          ? a.push({
              id: `${c.id}-rel`,
              rowId: c.id,
              field: 'relation',
              from: c.relation,
              to: 'Spouse',
              label: `Row ${e.indexOf(c) + 1}: Relation “${c.relation}” → “Spouse”`,
              confidence: 0.98,
              why: '“Wife” and “Husband” both map to the allowed value Spouse.',
            })
          : o.relation &&
            /child|kid/i.test(c.relation) &&
            a.push({
              id: `${c.id}-rel`,
              rowId: c.id,
              field: 'relation',
              from: c.relation,
              to: c.gender === 'Female' ? 'Daughter' : 'Son',
              label: `Row ${e.indexOf(c) + 1}: Relation “${c.relation}” → “${c.gender === 'Female' ? 'Daughter' : 'Son'}”`,
              confidence: 0.9,
              why: 'Child mapped using the gender column.',
            }),
        o.category)
      ) {
        const d = e.find(
          (u) =>
            u.id !== c.id &&
            u.employeeNo === c.employeeNo &&
            u.relation === 'Employee' &&
            categoryLetters.slice(0, t).includes(u.category),
        )
        if (d) {
          a.push({
            id: `${c.id}-cat`,
            rowId: c.id,
            field: 'category',
            from: c.category,
            to: d.category,
            label: `Row ${e.indexOf(c) + 1}: Category ${c.category} → ${d.category} (same as employee ${c.employeeNo})`,
            confidence: 0.88,
            why: `Category ${c.category} doesn’t exist on this quote. Dependants usually share their employee’s category.`,
          })
        }
      }
      if (o.dob && c.dob) {
        const d =
          /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(c.dob) ||
          /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/.exec(c.dob)
        if (d) {
          const u =
            d[1].length === 4
              ? `${d[3].padStart(2, '0')}-${d[2].padStart(2, '0')}-${d[1]}`
              : `${d[1].padStart(2, '0')}-${d[2].padStart(2, '0')}-${d[3]}`
          if (u === c.dob || !parseDateOfBirth(u)) return
          a.push({
            id: `${c.id}-dob`,
            rowId: c.id,
            field: 'dob',
            from: c.dob,
            to: u,
            label: `Row ${e.indexOf(c) + 1}: Date “${c.dob}” → “${u}”`,
            confidence: 0.95,
            why: 'Same date written in the required DD-MM-YYYY format.',
          })
        }
      }
    }
  })
  const s = e
    .filter((c) => {
      var o
      return ((o = r.errors[c.id]) == null ? undefined : o.dob) && !c.dob
    })
    .map((c) => ({
      rowId: c.id,
      label: `Row ${e.indexOf(c) + 1}: ${c.name} has no date of birth`,
      action: 'Ask the client for it. Age drives the premium, so it can’t be guessed.',
    }))
  const i: Record<string, number> = {}
  const l = e.filter((c) => {
    const o = `${c.name}|${c.dob}`
    return i[o] ? true : ((i[o] = 1), false)
  })
  return { fixes: a, unfixable: s, duplicates: l }
}
export function summarizeCensusForAi(e: readonly CensusMember[], t: Date | null) {
  if (e.length < 3) return null
  const r = summarizeCensus(e, t)
  const a = r.relation.Employee ?? 0
  const s = r.total - a
  const i = e.filter((d) => d.relation === 'Employee' && d.marital === 'Married').length
  const l = []
  if (r.over60) {
    l.push(
      `${r.over60} member${r.over60 > 1 ? 's are' : ' is'} over 60, so ${r.over60 > 1 ? 'they need' : 'needs'} a Medical Application Form and may be loaded.`,
    )
  }
  if (r.total < 20) {
    l.push('Under 20 lives: every member will need a MAF.')
  }
  const c = e.filter((d) => d.gender === 'Female' && d.marital === 'Married').length
  if (c / r.total > 0.25) {
    l.push(`${c} married women: maternity cover will be a large share of cost.`)
  }
  const o = Object.entries(r.category)
    .map(([d, u]) => `${u} in Category ${d}`)
    .join(', ')
  l.push(`Split: ${o}.`)
  return {
    headline: `${formatNumber(r.total)} lives: ${a} employees and ${s} dependants (${(s / Math.max(a, 1)).toFixed(1)} per employee). Average age ${r.avgAge.toFixed(1)}.`,
    bullets: [
      `Gender: ${r.gender.Male ?? 0} male, ${r.gender.Female ?? 0} female.`,
      `${i} of ${a} employees are married; ${(r.relation.Son ?? 0) + (r.relation.Daughter ?? 0)} children covered.`,
      ...l,
    ],
  }
}
export function suggestPlans(
  e: PricedCensus,
  t: string,
  r: { priorities?: readonly string[]; budget?: number | '' | null } = {},
) {
  const a = e.categories.find((u) => u.letter === t)
  const s = e.census.filter((u) => u.category === t)
  if (!a || !s.length) return null
  const i = summarizeCensus(s, e.startDate)
  const l = (s.length - (i.relation.Employee ?? 0)) / Math.max(1, i.relation.Employee ?? 1)
  const c = plans
    .filter((u) => u.emirates.includes(a.emirate))
    .map((u) => {
      const m = calculatePricing(
        {
          ...e,
          categories: [{ ...a, planId: u.id, benefits: createBenefits(), optional: {} }],
        },
        e.census,
      ).categories[0]
      const f = m.premium / Math.max(1, m.members)
      let v = 0
      const b = r.priorities ?? []
      v += b.includes('Low cost') ? 3e4 / f : 12e3 / f
      if (b.includes('Broad network')) {
        v += u.tier === 'Comprehensive' ? 6 : u.tier === 'Enhanced' ? 3 : 0
      }
      if (b.includes('Low co-pays')) {
        v += u.opDeductible.includes('50') ? 4 : u.opDeductible.includes('75') ? 2 : 0
      }
      if (i.avgAge > 40) {
        v += u.tier !== 'Basic' ? 2 : -1
      }
      if (r.budget && f > r.budget) {
        v -= 20
      }
      return { plan: u, perMember: f, score: v }
    })
    .sort((u, m) => m.score - u.score)
  const o = c[0]
  if (!o) return null
  const d = []
  d.push(
    i.avgAge < 36
      ? `Young group (average age ${i.avgAge.toFixed(0)})`
      : `Average age ${i.avgAge.toFixed(0)} benefits from a wider network`,
  )
  d.push(l < 0.6 ? 'mostly employee-only cover' : `${l.toFixed(1)} dependants per employee`)
  d.push(
    r.budget
      ? o.perMember <= r.budget
        ? `within your AED ${formatNumber(r.budget)} budget per member`
        : 'closest to your budget'
      : `${formatAed(o.perMember, { dp: 0 })} per member`,
  )
  return { planId: o.plan.id, reason: `${d[0]}, ${d[1]}; ${d[2]}.`, ranked: c }
}
export function comparePlans(e: readonly string[], t: Record<string, number>) {
  const r = e.map(getPlan).filter((plan) => plan !== undefined)
  if (!r.length) return []
  const a = [...r].sort((o, d) => t[o.id] - t[d.id])[0]
  const s = [...r].sort((o, d) => d.aal - o.aal)[0]
  const i = [
    `${formatTpa(a.tpa)} ${a.name} is the cheapest at ${formatAed(t[a.id], { dp: 0 })} a year for this category.`,
    `${formatTpa(s.tpa)} ${s.name} has the highest annual limit (${formatAed(s.aal, { dp: 0 })}) and ${s.scope.toLowerCase()} cover.`,
  ]
  if (new Set(r.map((o) => o.scope)).size > 1) {
    i.push(`Territorial scope differs: ${r.map((o) => `${o.name} ${o.scope}`).join('; ')}.`)
  }
  if (new Set(r.map((o) => o.room)).size > 1) {
    i.push(
      `Room types differ (${r.map((o) => o.room).join(' vs ')}), which matters for in-patient stays.`,
    )
  }
  return i
}
export function suggestBenefitFixes(e: PricedCensus, t: Pricing) {
  const r: {
    id: string
    letter: string
    benefit: string
    to: string
    save: number
    text: string
    why: string
  }[] = []
  e.categories.forEach((a) => {
    ;[
      { id: 'deductible', to: '20% max AED 100' },
      { id: 'drugsCopay', to: '20%' },
      { id: 'dental', to: 'Not covered' },
    ].forEach((i) => {
      if (a.benefits[i.id] === i.to) return
      const l = calculatePricing(
        {
          ...e,
          categories: e.categories.map((o) =>
            o.letter === a.letter ? { ...o, benefits: { ...o.benefits, [i.id]: i.to } } : o,
          ),
        },
        e.census,
      )
      const c = t.total - l.total
      if (c > 500) {
        r.push({
          id: `${a.letter}-${i.id}`,
          letter: a.letter,
          benefit: i.id,
          to: i.to,
          save: c,
          text: `Change Category ${a.letter} ${(benefitOptions.find((o) => o.id === i.id)?.name ?? i.id).toLowerCase()} from “${a.benefits[i.id]}” to “${i.to}”: saves about ${formatAed(c, { dp: 0 })} a year (${formatAed(c / 12, { dp: 0 })}/month).`,
          why: `Recalculated with the same census and rating factors; only this benefit changed. Members pay more out of pocket for ${i.id === 'dental' ? 'dental treatment' : 'each visit or prescription'}.`,
        })
      }
    })
  })
  return r.sort((a, s) => s.save - a.save).slice(0, 3)
}
export function forecastDependants(e: Pick<PricedCensus, 'census'>, t: Pricing, r = 12e3) {
  const a = e.census.filter((o) => o.relation === 'Employee').length
  const s = t.memberRows.filter((o) => o.relation !== 'Employee').reduce((o, d) => o + d.premium, 0)
  const i = t.memberRows.filter((o) => o.relation === 'Employee').reduce((o, d) => o + d.premium, 0)
  if (!s) return null
  const l = r * a
  const c = Math.min(100, Math.max(0, Math.ceil(((i + s - l) / s) * 20) * 5))
  return c <= 0
    ? {
        share: 0,
        text: `Employer can cover dependants in full and stay within AED ${formatNumber(r)} per employee.`,
        why: `Employer cost ${formatAed(i + s, { dp: 0 })} vs budget ${formatAed(l, { dp: 0 })} (${a} employees × AED ${formatNumber(r)}).`,
      }
    : {
        share: c,
        text: `Employees pay ${c}% of dependants’ premium. Employer cost drops to about ${formatAed(i + s * (1 - c / 100), { dp: 0 })}, within an AED ${formatNumber(r)} per employee budget.`,
        why: `Employees are covered 100% by the employer (UAE requirement). Dependants’ premium is ${formatAed(s, { dp: 0 })}. Budget assumed: AED ${formatNumber(r)} × ${a} employees. Change the budget to refine.`,
      }
}
export function flagPremium(e: Pick<Pricing, 'premium' | 'members'>) {
  const t = e.premium / Math.max(1, e.members)
  const r = 3500
  const a = 14e3
  return t > a
    ? {
        level: 'high',
        text: `Average premium is ${formatAed(t, { dp: 0 })} per member, above the usual ${formatAed(r, { dp: 0 })}–${formatAed(a, { dp: 0 })} range for SME groups.`,
        why: 'Likely causes: older members, many married women (maternity), or comprehensive plans with riders. Check the age bands and benefit loadings.',
      }
    : t < r
      ? {
          level: 'low',
          text: `Average premium is ${formatAed(t, { dp: 0 })} per member, below the usual range.`,
          why: 'Check that every member has a date of birth and that categories have the intended plans.',
        }
      : {
          level: 'ok',
          text: `Average premium ${formatAed(t, { dp: 0 })} per member is within the expected ${formatAed(r, { dp: 0 })}–${formatAed(a, { dp: 0 })} range.`,
          why: 'Range from recent SME quotes for the same TPAs (sample benchmark).',
        }
}
export function draftQuoteSummary(e: QuoteDraft, t: Pricing | null) {
  if (!t) return null
  const r = e.categories
    .map((s) => {
      var i
      var l
      return `Category ${s.letter}: ${formatTpa((i = getPlan(s.planId)) == null ? undefined : i.tpa)} ${((l = getPlan(s.planId)) == null ? undefined : l.name) ?? '—'}`
    })
    .join('; ')
  const a = summarizeCensus(e.census, e.startDate)
  return [
    `${e.company} (${e.industry}) is quoting group medical cover for ${t.members} lives starting ${formatDate(e.startDate)}.`,
    `${r}. Total annual premium ${formatAed(t.total, { dp: 0 })} including the Basmah fee and 5% VAT (${formatAed(t.total / Math.max(1, t.members), { dp: 0 })} per member).`,
    `Average age ${a.avgAge.toFixed(1)}; ${t.mafCount} member${t.mafCount === 1 ? '' : 's'} will need a MAF.${e.previouslyInsured ? ` Previously insured with ${e.previousInsurer}.` : ''}`,
  ]
}
export function checkSubmission(e: QuoteDraft, t: Pricing | null) {
  var a
  const r = []
  if (!e.declaration) {
    r.push({ level: 'blocking', text: 'Declaration not ticked', step: 4 })
  }
  if (!e.attachments.some((s) => /licen/i.test(s.type ?? s.name))) {
    r.push({
      level: 'warning',
      text: 'Trade licence copy not attached. Underwriting usually asks for it.',
      step: 4,
    })
  }
  if (e.previouslyInsured && !e.attachments.some((s) => /claims|mhd/i.test(s.type ?? s.name))) {
    r.push({
      level: 'warning',
      text: `Previously insured with ${e.previousInsurer || 'another insurer'} but no claims report (MHD) attached.`,
      step: 4,
    })
  }
  if (t != null && t.mafCount) {
    r.push({
      level: 'info',
      text: `${t.mafCount} members will need MAFs (over 60 or group under 20).`,
      step: 1,
    })
  }
  if (
    e.contact.email &&
    e.website &&
    !(
      (a = e.contact.email.split('@')[1]) != null &&
      a.includes(e.website.replace(/^www\./, '').split('.')[0])
    )
  ) {
    r.push({
      level: 'warning',
      text: 'Contact email domain doesn’t match the company website.',
      step: 0,
    })
  }
  if (e.startDate && daysBetween(today(), e.startDate) < 14) {
    r.push({
      level: 'warning',
      text: `Policy starts in ${daysBetween(today(), e.startDate)} days: MAFs and underwriting may not finish in time.`,
      step: 0,
    })
  }
  if (!e.notes) {
    r.push({
      level: 'info',
      text: 'No notes to the underwriter. Adding context (renewal, claims, urgency) speeds up review.',
      step: 4,
    })
  }
  return r
}
export function summarizeQuote(e: BrokerQuote) {
  var i
  const t = e.pricing
  const r = quoteStatuses[e.status as keyof typeof quoteStatuses]?.label ?? e.status
  const a: { stage: string; happened: string; next: string; blockers: string[] } = {
    stage: r,
    happened: '',
    next: '',
    blockers: [],
  }
  if (e.maf) {
    const l = e.maf.members.filter((u) => completedMafStatuses.includes(u.status)).length
    a.happened = `Client accepted; MAF sent to ${e.maf.members.filter((u) => u.sentOn).length} members on ${formatDate(e.maf.sentAt)}. ${l} of ${e.maf.members.length} submitted (${roundPercent(l, e.maf.members.length)}%).`
    a.next = `Chase the remaining forms before ${formatDate(e.maf.dueDate)}, review flagged forms, then submit to underwriting.`
    const c = e.maf.members.filter((u) => u.status === 'needs_review').length
    if (c) {
      a.blockers.push(`${c} forms need review`)
    }
    const o = e.maf.members.filter((u) => u.status === 'bounced').length
    if (o) {
      a.blockers.push(`${o} emails bounced`)
    }
    const d = e.maf.members.filter((u) => u.status === 'not_sent').length
    if (d) {
      a.blockers.push(`${d} members have no email`)
    }
  } else if (e.status === 'accepted') {
    a.happened = `Client accepted the proposal (${formatAed(t == null ? undefined : t.total, { dp: 0 })} a year).`
    a.next = 'Send Member Application Forms to every employee.'
  } else {
    if (e.status === 'under_review') {
      a.happened = `Submitted version ${e.version} to underwriting; ${assistantName} asked for MAFs for members over 60.`
      a.next = 'Upload the requested MAFs, then wait for approval (usually 1 working day).'
      if (t != null && t.mafCount) {
        a.blockers.push(`${t.mafCount} MAFs requested by the underwriter`)
      }
    } else {
      if (['quoted', 'proposal_sent'].includes(e.status)) {
        a.happened = `Underwriting approved indicative terms at ${formatAed(t == null ? undefined : t.total, { dp: 0 })} a year.`
        a.next =
          e.status === 'quoted'
            ? 'Send the proposal to the client.'
            : `Follow up with ${((i = e.contact) == null ? undefined : i.name) ?? 'the client'} before ${formatDate(e.validUntil)}.`
      } else {
        if (e.status === 'draft' || e.status === 'in_progress') {
          a.happened = `Quote is being prepared (step ${e.step ?? 1} of 5).`
          a.next = 'Finish the census, plans and pricing, then submit.'
        } else {
          a.happened = `Quote is ${r.toLowerCase()}.`
          a.next = ['declined', 'lost', 'expired'].includes(e.status)
            ? 'Duplicate the quote if the client wants to try again.'
            : 'Nothing needed from you right now.'
        }
      }
    }
  }
  return a
}
const assistantName = 'Sara Khan'
export function summarizeVersions(e: readonly { event?: boolean }[]) {
  return e.filter((r) => !r.event).length < 2
    ? null
    : [
        'Version 4 added dental AED 2,000 for Category A at the client’s request.',
        'The underwriter asked for MAFs for the two members over 60 (O’Brien family).',
        'You uploaded the MAF for M. O’Brien; the second one (S. O’Brien) is not confirmed yet.',
        'Open item: confirm both MAFs are uploaded so the review can finish.',
      ]
}
export function draftProposalSummary(e: BrokerQuote) {
  var r
  var a
  const t = e.pricing
  if (!t) return ''
  return `This proposal covers ${t.members} employees and dependants of ${e.company} from ${formatDate(e.startDate)}, with ${e.categories
    .map((s) => {
      var i
      return `${(i = getPlan(s.planId)) == null ? undefined : i.name} for Category ${s.letter}`
    })
    .join(
      ' and ',
    )}. The total annual premium is ${formatAed(t.total, { dp: 0 })} including the Basmah fee and VAT, about ${formatAed(t.total / t.members, { dp: 0 })} per member. Cover includes ${(r = getPlan(e.categories[0].planId)) == null ? undefined : r.scope.toLowerCase()} treatment up to ${formatAed((a = getPlan(e.categories[0].planId)) == null ? undefined : a.aal, { dp: 0 })} a year.`
}
export function draftProposalEmail(e: BrokerQuote, t: { name: string; agency: string }) {
  if (!e.pricing) return ''
  return `Dear ${e.contact.name.split(' ')[0]},

Thank you for the chance to quote ${e.company}'s group medical cover. Our proposal covers ${e.pricing.members} people from ${formatDate(e.startDate)} for ${formatAed(e.pricing.total, { dp: 0 })} a year, including the Basmah fee and VAT.

The main points:
• ${e.categories.map((r) => {
    var a
    var s
    return `Category ${r.letter}: ${formatTpa((a = getPlan(r.planId)) == null ? undefined : a.tpa)} ${(s = getPlan(r.planId)) == null ? undefined : s.name}`
  }).join(`
• `)}
• Valid until ${formatDate(e.validUntil)}

Once you confirm, we’ll send each employee a short online health form (about 10 minutes).

I'm happy to walk you through it on a call this week.

Kind regards,
${t.name}
${t.agency}`
}
export function summarizeMafProgress(e: MafRecord) {
  const t = today()
  const r = e.members.length
  const a = e.members.filter((o) => completedMafStatuses.includes(o.status)).length
  const s = e.members.filter((o) => ['opened', 'in_progress'].includes(o.status))
  const i = e.members.filter((o) => o.status === 'sent')
  const l = daysBetween(t, e.dueDate)
  const c = [...s.filter((o) => o.progress < 50), ...i]
  return {
    headline: `${a} of ${r} forms submitted (${roundPercent(a, r)}%). Due in ${l} days. At the current pace (about ${Math.max(1, Math.round(a / Math.max(1, daysBetween(e.sentAt, new Date()))))} a day) you’ll reach about ${Math.min(r, a + Math.round((a / Math.max(1, daysBetween(e.sentAt, new Date()))) * l))} by the due date.`,
    risk: `${c.length} members are at risk of missing the due date: ${i.length} haven’t opened the link and ${s.filter((o) => o.progress < 50).length} started but are less than half done.`,
    action: s.length
      ? `Send an SMS reminder to the ${s.length} members who opened but didn’t finish; SMS gets faster replies than a third email.`
      : 'Send a reminder to members who haven’t opened the link.',
    targets: s.map((o) => o.id),
    other: `${e.members.filter((o) => o.status === 'bounced').length} emails bounced and ${e.members.filter((o) => o.status === 'not_sent').length} members have no email: fix their contact details and resend.`,
  }
}
export function draftReminder(
  e: Pick<Member, 'name' | 'progress'>,
  t: string,
  r: Date,
  a = 'Email',
) {
  const s = e.name.split(' ')[0]
  return a === 'SMS'
    ? `Hi ${s}, ${t} needs your health form by ${formatDate(r)}. ${e.progress ? `You're ${e.progress}% done – ` : ''}it takes about ${e.progress ? 5 : 10} min: {Link}`
    : `Hi ${s},

${e.progress ? `You’ve already completed ${e.progress}% of your health form – nice work. ` : ''}${t} needs everyone’s form by ${formatDate(r)} so your medical cover can start on time.

${e.progress ? 'Pick up where you left off' : 'It takes about 10 minutes'}: {Link}

If you have questions, just reply to this email.

Thanks,
{Sender}`
}
export function summarizeDisclosures(e: readonly Member[]) {
  const t: {
    member: string
    memberId: string
    who: string
    condition: string
    since: string
    treatment: string
    status: string
    question?: string
  }[] = []
  e.forEach((a) =>
    a.disclosures.forEach((s) => {
      var i
      return t.push({
        member: a.name,
        memberId: a.id,
        who: s.who === 'self' ? 'Employee' : s.who === 'spouse' ? 'Spouse' : 'Child',
        condition: s.condition,
        since: s.since,
        treatment: s.treatment,
        status: s.status,
        question:
          (i = defaultMafSections.find((l) => l.id === s.question)) == null ? undefined : i.text,
      })
    }),
  )
  const r: Record<string, number> = {}
  t.forEach((a) => {
    const key = String(a.question)
    r[key] = (r[key] ?? 0) + 1
  })
  return {
    rows: t,
    group: `${new Set(t.map((a) => a.memberId)).size} of ${e.filter((a) => completedMafStatuses.includes(a.status)).length} submitted forms declare a condition (${t.length} answers). ${Object.entries(
      r,
    )
      .map(([a, s]) => `${s} × “${a}”`)
      .join('; ')}.`,
  }
}
export function findMafMismatches(e: readonly Member[]) {
  return e
    .filter((t) => t.mismatch.length && completedMafStatuses.includes(t.status))
    .map((t) => ({
      member: t,
      issues: t.mismatch.map((r) => `${r.field}: census says ${r.census}, form says ${r.maf}`),
    }))
}
