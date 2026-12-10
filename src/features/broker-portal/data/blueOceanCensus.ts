import { completedMafStatuses, mafDefaults, mafDelivery, sexOptions } from './planCatalog'
import { addDays, padTwo, today } from '../lib/formatters'
import type { CensusMember } from '../model/types'

type Employee = Pick<
  CensusMember,
  'id' | 'name' | 'dob' | 'gender' | 'nationality' | 'category' | 'memberType'
> & {
  dependants: number
  tier: string
  age: number
}
type Disclosure = {
  who: string
  question: string
  condition: string
  since: string
  treatment: string
  status: string
}
type Mismatch = { field: string; census: string | null; maf: string | null }

function createRandom(e: number) {
  let t = e
  return () => ((t = (t * 9301 + 49297) % 233280), t / 233280)
}
let blueOceanCensusSeed: { rows: CensusMember[]; employees: Employee[] } | null = null
function getBlueOceanCensus() {
  if (blueOceanCensusSeed) return blueOceanCensusSeed
  const e = createRandom(424242)
  const t = <T>(s: readonly T[]) => s[Math.floor(e() * s.length)]
  const r: CensusMember[] = []
  const a: Employee[] = []
  for (let s = 1; s <= 50; s += 1) {
    const i = `C${String(s).padStart(3, '0')}`
    const l = e() < 0.45 ? 'Male' : 'Female'
    const c = e() < 0.5
    const o = t(mafDelivery)
    const d = t(mafDefaults[l])
    const u = 23 + Math.floor(e() * 38)
    const m = 2026 - u
    const f = `${padTwo(1 + Math.floor(e() * 28))}-${padTwo(1 + Math.floor(e() * 12))}-${m}`
    const v = s <= 18 ? 'A' : 'B'
    const b = v === 'A' ? 'HSB' : 'LSB'
    const h = t(sexOptions)
    r.push({
      id: `cr${s}e`,
      employeeNo: i,
      name: `${d} ${o}`,
      relation: 'Employee',
      dob: f,
      gender: l,
      marital: c ? 'Married' : 'Single',
      nationality: h,
      visaEmirate: 'Dubai',
      category: v,
      memberType: b,
    })
    let C = 0
    let y = false
    if (c) {
      const N = l === 'Male' ? 'Female' : 'Male'
      r.push({
        id: `cr${s}s`,
        employeeNo: i,
        name: `${t(mafDefaults[N])} ${o}`,
        relation: 'Spouse',
        dob: `${padTwo(1 + Math.floor(e() * 28))}-${padTwo(1 + Math.floor(e() * 12))}-${m + 2}`,
        gender: N,
        marital: 'Married',
        nationality: h,
        visaEmirate: 'Dubai',
        category: v,
        memberType: b,
      })
      C += 1
      y = true
      const A = e() < 0.55 ? 1 + Math.floor(e() * 2) : 0
      for (let S = 0; S < A; S += 1) {
        const k = e() < 0.5 ? 'Male' : 'Female'
        r.push({
          id: `cr${s}c${S}`,
          employeeNo: i,
          name: `${t(mafDefaults[k])} ${o}`,
          relation: k === 'Male' ? 'Son' : 'Daughter',
          dob: `${padTwo(1 + Math.floor(e() * 28))}-${padTwo(1 + Math.floor(e() * 12))}-${2012 + Math.floor(e() * 12)}`,
          gender: k,
          marital: 'Single',
          nationality: h,
          visaEmirate: 'Dubai',
          category: v,
          memberType: b,
        })
        C += 1
      }
    }
    const p = C - (y ? 1 : 0)
    const x =
      C === 0
        ? 'Employee only'
        : y && p
          ? 'Family'
          : y
            ? 'Employee + spouse'
            : 'Employee + children'
    a.push({
      id: i,
      name: `${d} ${o}`,
      dob: f,
      gender: l,
      nationality: h,
      category: v,
      memberType: b,
      dependants: C,
      tier: x,
      age: u,
    })
  }
  blueOceanCensusSeed = { rows: r, employees: a }
  return blueOceanCensusSeed
}
export const buildBlueOceanRows = () => getBlueOceanCensus().rows.map((e) => ({ ...e }))
const blueOceanMafStatuses = [
  'submitted',
  'opened',
  'submitted',
  'in_progress',
  'submitted',
  'needs_review',
  'submitted',
  'sent',
  'submitted',
  'in_progress',
  'submitted',
  'bounced',
  'opened',
  'submitted',
  'expired',
  'submitted',
  'in_progress',
  'submitted',
  'not_sent',
  'submitted',
  'needs_review',
  'opened',
  'submitted',
  'in_progress',
  'submitted',
  'sent',
  'submitted',
  'expired',
  'submitted',
  'opened',
  'needs_review',
  'submitted',
  'in_progress',
  'submitted',
  'bounced',
  'submitted',
  'opened',
  'submitted',
  'sent',
  'in_progress',
  'submitted',
  'needs_review',
  'submitted',
  'not_sent',
  'opened',
  'submitted',
  'in_progress',
  'expired',
  'submitted',
  'sent',
] as const
const blueOceanDisclosures: Partial<Record<number, Disclosure[]>> = {
  5: [
    {
      who: 'self',
      question: 'q1',
      condition: 'Type 2 diabetes',
      since: '2019',
      treatment: 'Metformin 500 mg twice daily; HbA1c 6.9% (Oct 2026)',
      status: 'Ongoing, controlled',
    },
  ],
  20: [
    {
      who: 'spouse',
      question: 'q2',
      condition: 'Hypertension',
      since: '2021',
      treatment: 'Amlodipine 5 mg daily',
      status: 'Ongoing, controlled',
    },
    {
      who: 'spouse',
      question: 'q8',
      condition: 'Regular medication',
      since: '2021',
      treatment: 'See hypertension',
      status: 'Ongoing',
    },
  ],
  13: [
    {
      who: 'self',
      question: 'q4',
      condition: 'Asthma (mild, intermittent)',
      since: 'Childhood',
      treatment: 'Salbutamol inhaler as needed',
      status: 'Ongoing, mild',
    },
  ],
  31: [
    {
      who: 'self',
      question: 'q6',
      condition: 'Laparoscopic appendectomy',
      since: 'March 2024',
      treatment: 'Fully recovered, no follow-up',
      status: 'Resolved',
    },
  ],
}
const blueOceanMafFields: Partial<Record<number, Mismatch[]>> = {
  30: [{ field: 'Date of birth', census: null, maf: null }],
  41: [{ field: 'Dependants', census: null, maf: null }],
}
export function blueOceanMemberRules(e: Date) {
  const { employees } = getBlueOceanCensus()
  const r = today()
  const a = addDays(r, -9)
  const s = employees.map((c, o) => {
    const d = blueOceanMafStatuses[o]
    const u = c.name.split(' ')[0].toLowerCase()
    const m = c.name.split(' ').slice(1).join('').toLowerCase()
    const v =
      d === 'not_sent'
        ? ''
        : d === 'bounced'
          ? `${u}.${m}@crescentmedcal.ae`
          : `${u}.${m}@crescentmedical.ae`
    const b =
      o % 9 === 4
        ? ''
        : `+971 5${o % 6} ${String(200 + o * 7).slice(-3)} ${String(4100 + o * 37).slice(-4)}`
    const h = {
      submitted: -(1 + (o % 6)),
      needs_review: -2,
      in_progress: -(o % 3),
      opened: -(2 + (o % 4)),
      sent: -9,
      bounced: -9,
      expired: -9,
      not_sent: null,
    }[d]
    const C = blueOceanDisclosures[o] ?? []
    let y: Mismatch[] = []
    const mismatch = blueOceanMafFields[o]?.[0]
    if (mismatch) {
      y =
        mismatch.field === 'Date of birth'
          ? [
              {
                field: 'Date of birth',
                census: c.dob,
                maf: c.dob.replace(/^(\d{2})-(\d{2})/, '$2-$1'),
              },
            ]
          : [
              {
                field: 'Dependants',
                census: String(c.dependants),
                maf: String(c.dependants + 1),
              },
            ]
    }
    const p = completedMafStatuses.includes(d)
    return {
      ...c,
      email: v,
      mobile: b,
      channel: d === 'not_sent' ? '—' : o % 4 === 0 ? 'Email + SMS' : 'Email',
      sentOn: d === 'not_sent' ? null : a,
      lastActivity: h == null ? null : addDays(new Date(), h),
      status: d,
      progress: d === 'in_progress' ? 40 + (o % 4) * 15 : d === 'opened' ? 0 : p ? 100 : 0,
      disclosure: C.length > 0,
      disclosures: C,
      mismatch: y,
      reviewed: false,
      correction: null,
      signature: p
        ? {
            name: c.name,
            at: addDays(new Date(), h ?? 0),
            ip: `94.200.${10 + o}.${(o * 13) % 250}`,
          }
        : null,
      documents:
        p && C.length
          ? [
              {
                name: o === 31 ? 'Discharge summary.pdf' : 'Latest lab report.pdf',
                size: '220 KB',
              },
            ]
          : [],
      prior: p
        ? {
            insured: o % 3 !== 0,
            insurer: o % 3 !== 0 ? 'Sukoon Insurance' : '',
            end: '31/12/2026',
          }
        : null,
    }
  })
  const i = addDays(r, 6)
  const l: { id: string; at: Date | null; actor: string; action: string; kind: string }[] = []
  l.push({
    id: 'l0',
    at: a,
    actor: 'Muhammad Ali',
    action: 'MAF sent to 48 members by email (2 had no email)',
    kind: 'send',
  })
  l.push({
    id: 'l1',
    at: addDays(a, 0),
    actor: 'System',
    action: '2 emails bounced: invalid domain crescentmedcal.ae',
    kind: 'bounce',
  })
  l.push({
    id: 'l2',
    at: addDays(a, 3),
    actor: 'System',
    action: 'Automatic reminder 1 of 3 sent to 26 members',
    kind: 'reminder',
  })
  l.push({
    id: 'l3',
    at: addDays(a, 6),
    actor: 'System',
    action: 'Automatic reminder 2 of 3 sent to 17 members',
    kind: 'reminder',
  })
  s.filter((c) => completedMafStatuses.includes(c.status))
    .slice(0, 8)
    .forEach((c, o) =>
      l.push({
        id: `s${o}`,
        at: c.lastActivity,
        actor: c.name,
        action: 'Submitted MAF',
        kind: 'submit',
      }),
    )
  s.filter((c) => c.status === 'opened')
    .slice(0, 3)
    .forEach((c, o) =>
      l.push({
        id: `o${o}`,
        at: c.lastActivity,
        actor: c.name,
        action: 'Opened MAF link',
        kind: 'open',
      }),
    )
  return {
    sentAt: a,
    dueDate: i,
    template: 'standard',
    channel: 'Email',
    language: 'English',
    reminders: { every: 3, max: 3 },
    sender: 'Muhammad Ali, Direct Sales Two',
    minCompletion: 100,
    members: s,
    log: l.sort((c, o) => (o.at?.getTime() ?? 0) - (c.at?.getTime() ?? 0)),
    submittedToUw: false,
    policyStart: e,
  }
}
export function seedMafMembers(e: readonly CensusMember[], t: string) {
  const r: Record<string, CensusMember[]> = {}
  e.forEach((s) => {
    var i
    ;(r[(i = s.employeeNo)] || (r[i] = [])).push(s)
  })
  const a = `${t
    .split(' ')[0]
    .toLowerCase()
    .replace(/[^a-z]/g, '')}.ae`
  return Object.entries(r).map(([s, i], l) => {
    const c = i.find((v) => v.relation === 'Employee') ?? i[0]
    const o = i.length - 1
    const d = i.some((v) => v.relation === 'Spouse')
    const u =
      o === 0
        ? 'Employee only'
        : d && o > 1
          ? 'Family'
          : d
            ? 'Employee + spouse'
            : 'Employee + children'
    const [m, ...f] = c.name.split(' ')
    return {
      id: s,
      name: c.name,
      dob: c.dob,
      gender: c.gender,
      nationality: c.nationality,
      category: c.category,
      memberType: c.memberType,
      dependants: o,
      tier: u,
      email: l % 11 === 3 ? '' : `${m.toLowerCase()}.${f.join('').toLowerCase()}@${a}`,
      mobile:
        l % 7 === 5
          ? ''
          : `+971 50 ${String(300 + l * 11).slice(-3)} ${String(5200 + l * 41).slice(-4)}`,
      status: 'not_sent',
      channel: '—',
      sentOn: null,
      lastActivity: null,
      progress: 0,
      disclosure: false,
      disclosures: [],
      mismatch: [],
      reviewed: false,
      correction: null,
      signature: null,
      documents: [],
      prior: null,
    }
  })
}
