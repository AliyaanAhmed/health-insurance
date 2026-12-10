import { addDays, padTwo, today } from '../lib/formatters'
import { createBenefits, extraBenefits } from './planCatalog'
import { blueOceanMemberRules, buildBlueOceanRows } from './blueOceanCensus'
import type { CensusMember, QuoteCategory } from '../model/types'
export const demoBroker = {
  name: 'Muhammad Ali',
  email: 'muhammad.ali@directsalestwo.ae',
  agency: 'Direct Sales Two',
  channelCode: 'DS2',
  distributorNo: '182',
  defaultCommission: 10,
}
export const demoRoles = { name: 'Sara Khan' }
export const quoteStatuses = {
  draft: { label: 'Draft', tone: 'neutral' },
  in_progress: { label: 'In progress', tone: 'neutral' },
  submitted: { label: 'Submitted', tone: 'info' },
  under_review: { label: 'Under review', tone: 'info' },
  quoted: { label: 'Quoted', tone: 'accent' },
  proposal_sent: { label: 'Proposal sent', tone: 'accent' },
  accepted: { label: 'Accepted', tone: 'success' },
  maf_sent: { label: 'MAF sent', tone: 'info' },
  maf_in_progress: { label: 'MAF in progress', tone: 'info' },
  maf_completed: { label: 'MAF completed', tone: 'accent' },
  final_review: { label: 'Underwriting review', tone: 'info' },
  bound: { label: 'Bound', tone: 'success' },
  issued: { label: 'Policy issued', tone: 'success' },
  declined: { label: 'Declined', tone: 'danger' },
  lost: { label: 'Lost', tone: 'danger' },
  expired: { label: 'Expired', tone: 'muted' },
}
const quoteStages = ['maf_sent', 'maf_in_progress', 'maf_completed']
export const quoteStatusGroups: {
  id: string
  label: string
  match: (status: string) => boolean
}[] = [
  { id: 'all', label: 'All', match: () => true },
  { id: 'draft', label: 'Draft', match: (e) => e === 'draft' },
  { id: 'in_progress', label: 'In progress', match: (e) => e === 'in_progress' },
  { id: 'submitted', label: 'Submitted', match: (e) => ['submitted', 'under_review'].includes(e) },
  { id: 'quoted', label: 'Quoted', match: (e) => ['quoted', 'proposal_sent'].includes(e) },
  { id: 'accepted', label: 'Accepted', match: (e) => e === 'accepted' },
  { id: 'maf', label: 'MAF', match: (e) => quoteStages.includes(e) },
  { id: 'sold', label: 'Sold', match: (e) => ['final_review', 'bound', 'issued'].includes(e) },
  { id: 'lost', label: 'Lost', match: (e) => ['declined', 'lost', 'expired'].includes(e) },
]
export const quoteStatusOrder = [
  { id: 'draft', label: 'Draft' },
  { id: 'submitted', label: 'Submitted' },
  { id: 'under_review', label: 'Under review' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'proposal_sent', label: 'Proposal sent' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'maf_sent', label: 'MAF sent' },
  { id: 'maf_completed', label: 'MAF completed' },
  { id: 'final_review', label: 'Underwriting' },
  { id: 'bound', label: 'Bound' },
]
export const quoteStepByStatus = {
  draft: 0,
  in_progress: 0,
  submitted: 1,
  under_review: 2,
  quoted: 3,
  proposal_sent: 4,
  accepted: 5,
  maf_sent: 6,
  maf_in_progress: 6,
  maf_completed: 7,
  final_review: 8,
  bound: 9,
  issued: 9,
  declined: 2,
  lost: 4,
  expired: 3,
}
const statusFilters = [
  [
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
  ],
  [
    'E001',
    'Priya Kumar',
    'Spouse',
    '22-07-1987',
    'Female',
    'Married',
    'INDIA',
    'Dubai',
    'A',
    'HSB',
  ],
  ['E001', 'Aarav Kumar', 'Son', '05-11-2015', 'Male', 'Single', 'INDIA', 'Dubai', 'A', 'HSB'],
  [
    'E002',
    'Fatima Haddad',
    'Employee',
    '09-01-1979',
    'Female',
    'Married',
    'JORDAN',
    'Dubai',
    'A',
    'HSB',
  ],
  ['E002', 'Omar Haddad', 'Spouse', '17-04-1976', 'Male', 'Married', 'JORDAN', 'Dubai', 'A', 'HSB'],
  [
    'E003',
    "Michael O'Brien",
    'Employee',
    '30-06-1962',
    'Male',
    'Married',
    'IRELAND',
    'Dubai',
    'A',
    'HSB',
  ],
  [
    'E003',
    "Siobhan O'Brien",
    'Spouse',
    '12-02-1965',
    'Female',
    'Married',
    'IRELAND',
    'Dubai',
    'A',
    'HSB',
  ],
  [
    'E004',
    'Ana Santos',
    'Employee',
    '21-08-1995',
    'Female',
    'Single',
    'PHILIPPINES',
    'Dubai',
    'B',
    'LSB',
  ],
  ['E005', 'Joseph Mensah', 'Employee', '', 'Male', 'Single', 'GHANA', 'Sharjah', 'B', 'LSB'],
  [
    'E006',
    'Imran Qureshi',
    'Employee',
    '03-12-1990',
    'Male',
    'Married',
    'PAKISTAN',
    'Dubai',
    'B',
    'LSB',
  ],
  [
    'E006',
    'Ayesha Qureshi',
    'Spouse',
    '28-05-1993',
    'Female',
    'Married',
    'PAKISTAN',
    'Dubai',
    'B',
    'LSB',
  ],
  [
    'E006',
    'Zainab Qureshi',
    'Daughter',
    '16-09-2020',
    'Female',
    'Single',
    'PAKISTAN',
    'Dubai',
    'B',
    'LSB',
  ],
  [
    'E007',
    'Ahmed Hassan',
    'Employee',
    '11-10-1988',
    'Male',
    'Married',
    'EGYPT',
    'Dubai',
    'A',
    'HSB',
  ],
  [
    'E007',
    'Mariam Hassan',
    'Spouse',
    '02-03-1991',
    'Female',
    'Married',
    'EGYPT',
    'Dubai',
    'A',
    'HSB',
  ],
  ['E007', 'Youssef Hassan', 'Son', '19-07-2018', 'Male', 'Single', 'EGYPT', 'Dubai', 'A', 'HSB'],
  [
    'E008',
    'Sunil Perera',
    'Employee',
    '25-01-1983',
    'Male',
    'Married',
    'SRI LANKA',
    'Sharjah',
    'B',
    'LSB',
  ],
  [
    'E008',
    'Nadeesha Perera',
    'Wife',
    '08-06-1986',
    'Female',
    'Married',
    'SRI LANKA',
    'Sharjah',
    'B',
    'LSB',
  ],
  [
    'E009',
    'Elena Petrova',
    'Employee',
    '14-04-1992',
    'Female',
    'Single',
    'RUSSIA',
    'Dubai',
    'A',
    'HSB',
  ],
  ['E010', 'Rahul Menon', 'Employee', '07-07-1997', 'Male', 'Single', 'INDIA', 'Dubai', 'B', 'LSB'],
  [
    'E011',
    'Grace Wanjiru',
    'Employee',
    '19-02-1994',
    'Female',
    'Single',
    'KENYA',
    'Dubai',
    'B',
    'LSB',
  ],
  [
    'E012',
    'Karim Saleh',
    'Employee',
    '23-09-1981',
    'Male',
    'Married',
    'LEBANON',
    'Dubai',
    'A',
    'HSB',
  ],
  [
    'E012',
    'Lina Saleh',
    'Spouse',
    '15-12-1984',
    'Female',
    'Married',
    'LEBANON',
    'Dubai',
    'C',
    'HSB',
  ],
  ['E012', 'Adam Saleh', 'Son', '10-05-2012', 'Male', 'Single', 'LEBANON', 'Dubai', 'A', 'HSB'],
  ['E013', 'Bilal Ahmed', 'Employee', '01-08-1999', 'Male', 'Single', '', 'Dubai', 'B', 'LSB'],
  [
    'E014',
    'Hannah Clarke',
    'Employee',
    '27-11-1989',
    'Female',
    'Married',
    'UNITED KINGDOM',
    'Dubai',
    'A',
    'HSB',
  ],
]
const quoteTabs = [
  'employeeNo',
  'name',
  'relation',
  'dob',
  'gender',
  'marital',
  'nationality',
  'visaEmirate',
  'category',
  'memberType',
]
const defaultQuoteData = (e: readonly (readonly string[])[], t = 'r') =>
  e.map(
    (r, a) =>
      ({
        id: `${t}${a + 1}`,
        ...Object.fromEntries(quoteTabs.map((s, i) => [s, r[i]])),
      }) as CensusMember,
  )
export const quoteActivity = () => defaultQuoteData(statusFilters, 'up')
const demoViews = () =>
  defaultQuoteData(
    statusFilters.map((e) => {
      const t = [...e]
      if (t[1] === 'Joseph Mensah') {
        t[3] = '18-03-1990'
      }
      if (t[2] === 'Wife') {
        t[2] = 'Spouse'
      }
      if (t[1] === 'Lina Saleh') {
        t[8] = 'A'
      }
      if (t[1] === 'Bilal Ahmed') {
        t[6] = 'BANGLADESH'
      }
      return t
    }),
    'bo',
  )
const demoContacts = {
  Male: [
    'Arjun',
    'Hamza',
    'David',
    'Ali',
    'Joel',
    'Kevin',
    'Tariq',
    'Vikram',
    'Samuel',
    'Rami',
    'Mark',
    'Nabil',
  ],
  Female: [
    'Sana',
    'Maria',
    'Leila',
    'Anjali',
    'Grace',
    'Noura',
    'Emily',
    'Hiba',
    'Rosa',
    'Divya',
    'Sophie',
    'Reem',
  ],
}
const demoDefaults = [
  'Sharma',
  'Khan',
  'Fernandes',
  'Nasser',
  'Thomas',
  'Rahman',
  'Mitchell',
  'Iyer',
  'Haddad',
  'Cruz',
  'Saeed',
  'Varghese',
]
const demoAttachments = [
  'INDIA',
  'PAKISTAN',
  'PHILIPPINES',
  'EGYPT',
  'JORDAN',
  'UNITED KINGDOM',
  'LEBANON',
  'SRI LANKA',
]
function seededRandom(e: number) {
  let t = e
  return () => ((t = (t * 9301 + 49297) % 233280), t / 233280)
}
function createDemoCensus(e: number, t: number, r = ['A'], a = 2027) {
  const s = seededRandom(e)
  const i = <T>(o: readonly T[]) => o[Math.floor(s() * o.length)]
  const l: CensusMember[] = []
  let c = 1
  for (; l.length < t;) {
    const o = `E${padTwo(c++)}${e % 10}`
    const d = s() < 0.62 ? 'Male' : 'Female'
    const u = s() < 0.55
    const m = i(demoDefaults)
    const f = i(demoAttachments)
    const v = r[Math.floor(s() * r.length)]
    const b = v === 'A' ? 'HSB' : 'LSB'
    const h = 22 + Math.floor(s() * 36)
    const C = (y: number) =>
      `${padTwo(1 + Math.floor(s() * 28))}-${padTwo(1 + Math.floor(s() * 12))}-${a - y - 1}`
    if (
      (l.push({
        id: `g${e}-${l.length}`,
        employeeNo: o,
        name: `${i(demoContacts[d])} ${m}`,
        relation: 'Employee',
        dob: C(h),
        gender: d,
        marital: u ? 'Married' : 'Single',
        nationality: f,
        visaEmirate: 'Dubai',
        category: v,
        memberType: b,
      }),
      u && l.length < t)
    ) {
      const y = d === 'Male' ? 'Female' : 'Male'
      if (
        (l.push({
          id: `g${e}-${l.length}`,
          employeeNo: o,
          name: `${i(demoContacts[y])} ${m}`,
          relation: 'Spouse',
          dob: C(Math.max(21, h - 3)),
          gender: y,
          marital: 'Married',
          nationality: f,
          visaEmirate: 'Dubai',
          category: v,
          memberType: b,
        }),
        s() < 0.5 && l.length < t)
      ) {
        const p = s() < 0.5 ? 'Male' : 'Female'
        l.push({
          id: `g${e}-${l.length}`,
          employeeNo: o,
          name: `${i(demoContacts[p])} ${m}`,
          relation: p === 'Male' ? 'Son' : 'Daughter',
          dob: C(2 + Math.floor(s() * 14)),
          gender: p,
          marital: 'Single',
          nationality: f,
          visaEmirate: 'Dubai',
          category: v,
          memberType: b,
        })
      }
    }
  }
  return l
}
const createCategory = (
  e: string,
  t: string,
  r = 'Dubai',
  a: Record<string, string> = {},
): QuoteCategory => ({
  letter: e,
  planId: t,
  emirate: r,
  benefits: { ...createBenefits(), ...a },
  optional: {},
})
type DemoQuoteDefinition = [
  sequence: number,
  company: string,
  industry: string,
  status: string,
  members: number | null,
  categories: QuoteCategory[],
  startOffset: number,
  updateOffset: number,
  options: {
    productGroup: string
    version?: number
    tradeLicence?: string
    step?: number
    generatedOffset?: number
    noCensus?: boolean
    crescent?: boolean
  },
]

const demoQuoteDefinitions: DemoQuoteDefinition[] = [
  [
    3,
    'Blue Ocean Maritime LLC',
    'Logistics & Shipping',
    'under_review',
    null,
    [
      createCategory('A', 'nc-gnplus', 'Dubai', { dental: 'AED 2,000, 20% co-pay' }),
      createCategory('B', 'nc-rn2'),
    ],
    37,
    -1,
    { productGroup: 'pg-nextcare', version: 4, tradeLicence: 'DED-1127845', step: 5 },
  ],
  [
    12,
    'Al Noor Trading LLC',
    'Trading',
    'draft',
    18,
    [createCategory('A', '')],
    70,
    0,
    { productGroup: 'pg-nextcare', step: 2, noCensus: true },
  ],
  [
    9,
    'Gulf Bright Technologies FZ-LLC',
    'Technology',
    'in_progress',
    42,
    [
      createCategory('A', 'nas-gold', 'Dubai', { optical: 'AED 1,500, 20% co-pay' }),
      createCategory('B', 'nas-silver'),
    ],
    52,
    -2,
    { productGroup: 'pg-nas', step: 4, generatedOffset: -2 },
  ],
  [
    5,
    'Desert Rose Hospitality LLC',
    'Hotels & Hospitality',
    'quoted',
    64,
    [createCategory('A', 'gm-premier'), createCategory('B', 'gm-essential')],
    45,
    -3,
    { productGroup: 'pg-globemed', generatedOffset: -8 },
  ],
  [
    6,
    'Emirates Smart Schools LLC',
    'Educational Institutes',
    'proposal_sent',
    35,
    [createCategory('A', 'nc-gnplus', 'Abu Dhabi')],
    28,
    -4,
    { productGroup: 'pg-nextcare', generatedOffset: -10 },
  ],
  [
    2,
    'Crescent Medical Centre LLC',
    'Medical Providers',
    'maf_in_progress',
    null,
    [createCategory('A', 'nas-gold'), createCategory('B', 'nas-silver')],
    22,
    -1,
    { productGroup: 'pg-nas', generatedOffset: -20, crescent: true, version: 3 },
  ],
  [
    1,
    'Palm Coast Construction LLC',
    'Construction',
    'bound',
    85,
    [
      createCategory('A', 'gm-premier'),
      createCategory('B', 'gm-essential'),
      createCategory('C', 'gm-essential', 'Northern Emirates'),
    ],
    -40,
    -38,
    { productGroup: 'pg-globemed', generatedOffset: -70 },
  ],
  [
    11,
    'Falcon Freight Services LLC',
    'Logistics & Shipping',
    'submitted',
    16,
    [createCategory('A', 'nc-rn2')],
    33,
    -1,
    { productGroup: 'pg-nextcare', generatedOffset: -1 },
  ],
  [
    4,
    'Oasis Gourmet Restaurants LLC',
    'Restaurants',
    'declined',
    28,
    [createCategory('A', 'gm-essential')],
    20,
    -12,
    { productGroup: 'pg-globemed', generatedOffset: -25 },
  ],
  [
    7,
    'Skyline Consultancy FZE',
    'Consultancy',
    'lost',
    12,
    [createCategory('A', 'nas-silver')],
    15,
    -9,
    { productGroup: 'pg-nas', generatedOffset: -30 },
  ],
  [
    8,
    'Marina Retail Group LLC',
    'Retail',
    'expired',
    30,
    [createCategory('A', 'nc-rn2'), createCategory('B', 'nc-rn2', 'Northern Emirates')],
    5,
    -35,
    { productGroup: 'pg-nextcare', generatedOffset: -40 },
  ],
  [
    10,
    'Zenith Oil Field Services LLC',
    'Oil & Gas',
    'quoted',
    48,
    [createCategory('A', 'nc-gnplus'), createCategory('B', 'nc-rn2')],
    40,
    -2,
    { productGroup: 'pg-nextcare', generatedOffset: -22 },
  ],
  [
    13,
    'Harbour View Real Estate LLC',
    'Other Industries',
    'draft',
    20,
    [createCategory('A', 'nas-silver')],
    60,
    -1,
    { productGroup: 'pg-nas', step: 4 },
  ],
  [
    14,
    'Al Fajr Engineering Works LLC',
    'Construction',
    'in_progress',
    26,
    [createCategory('A', 'gm-premier')],
    48,
    -14,
    { productGroup: 'pg-globemed', step: 4, generatedOffset: -26 },
  ],
  [
    15,
    'Al Reem Hospitality LLC',
    'Hotels & Hospitality',
    'accepted',
    30,
    [createCategory('A', 'gm-premier'), createCategory('B', 'gm-essential')],
    35,
    -1,
    { productGroup: 'pg-globemed', generatedOffset: -12, version: 2 },
  ],
]
const demoQuoteMetadata = [
  'Business Bay, Dubai',
  'Jumeirah Lake Towers, Dubai',
  'Al Quoz, Dubai',
  'Khalifa City, Abu Dhabi',
  'Al Nahda, Sharjah',
  'Dubai Silicon Oasis',
]
export function createDemoQuotes() {
  const e = today()
  return demoQuoteDefinitions.map(([t, r, a, s, i, l, c, o, d], u) => {
    var C
    const m = addDays(e, c)
    const f = addDays(e, Math.min(o, d.generatedOffset ?? o) - 3)
    const v = `${padTwo(f.getMonth() + 1)}${String(f.getFullYear()).slice(2)}`
    const b = d.noCensus
      ? []
      : d.crescent
        ? buildBlueOceanRows()
        : i == null
          ? demoViews()
          : createDemoCensus(
              t * 7 + 3,
              i,
              l.map((y) => y.letter),
              m.getFullYear(),
            )
    const h =
      d.generatedOffset != null
        ? addDays(e, d.generatedOffset)
        : s === 'under_review'
          ? addDays(e, -6)
          : null
    return {
      id: `OR-SME-DS2-${v}-182-${String(t).padStart(6, '0')}`,
      seq: t,
      company: r,
      tradeLicence: d.tradeLicence ?? `DED-${(88e4 + t * 3113) % 999999}`,
      industry: a,
      emirate: l[0].emirate,
      address: demoQuoteMetadata[u % demoQuoteMetadata.length],
      contact: {
        name: ['Hassan Raza', 'Leena Joseph', 'Peter Grant', 'Mona Fawzi'][u % 4],
        title: 'HR Manager',
        email: `hr@${r.split(' ')[0].toLowerCase()}${((C = r.split(' ')[1]) == null ? undefined : C.toLowerCase()) ?? ''}.ae`,
        phone: `+971 50 ${String(1e6 + t * 76543).slice(0, 3)} ${String(4e3 + t * 37).slice(0, 4)}`,
      },
      productGroup: d.productGroup,
      categoryCount: l.length,
      categories: l,
      census: b,
      estMembers: i ?? b.length,
      startDate: m,
      endDate: addDays(addDays(m, 365), -1),
      previouslyInsured: u % 3 === 0,
      previousInsurer: u % 3 === 0 ? 'Sukoon Insurance' : '',
      commissionPct: 10,
      salesAgent: u % 2 ? 'Rashid (SA-014)' : '',
      status: s,
      step: d.step ?? 5,
      version: d.version ?? (s === 'draft' ? 1 : 1 + (t % 3)),
      createdAt: f,
      updatedAt: addDays(new Date(), o),
      generatedAt: h,
      validUntil: h ? addDays(h, 30) : null,
      maf: d.crescent ? blueOceanMemberRules(m) : null,
      notes: '',
      attachments:
        s === 'draft'
          ? []
          : [
              { name: 'Trade licence.pdf', size: '412 KB' },
              { name: 'Census.xlsx', size: '38 KB' },
            ],
    }
  })
}
export function createDemoMessages(e: { id: string }) {
  const t = new Date()
  return [
    {
      id: 'm1',
      author: 'system',
      text: 'Quote generated',
      at: addDays(t, -8),
      event: true,
      premium: null,
    },
    {
      id: 'm2',
      author: 'system',
      text: 'Quote edited (version 3 → 4)',
      at: addDays(t, -6),
      event: true,
      premium: { old: 286412.6, new: null },
    },
    {
      id: 'm3',
      author: 'broker',
      text: 'Hi Sara, client asked to add dental AED 2,000 for Category A. Updated in version 4. Census attached again for reference.',
      at: addDays(t, -6),
      attachment: 'Census v4.xlsx',
    },
    {
      id: 'm4',
      author: 'underwriter',
      text: "Thanks. Two members are over 60 (O'Brien family), please upload their MAFs so I can finish the review.",
      at: addDays(t, -2),
    },
    {
      id: 'm5',
      author: 'broker',
      text: 'Uploaded both MAFs under Documents.',
      at: addDays(t, -1),
      attachment: 'MAF - M OBrien.pdf',
    },
  ].map((r) => ({ ...r, quoteId: e.id }))
}
export const demoNotifications = [
  {
    id: 'n1',
    text: 'Sara Khan replied on Blue Ocean Maritime LLC',
    time: '2 h ago',
    unread: true,
    to: 'blue',
  },
  {
    id: 'n2',
    text: 'Zenith Oil Field Services LLC expires in 8 days',
    time: '5 h ago',
    unread: true,
  },
  {
    id: 'n3',
    text: '4 MAFs need review for Crescent Medical Centre LLC',
    time: '6 h ago',
    unread: true,
    to: 'crescent',
  },
  {
    id: 'n4',
    text: 'Al Reem Hospitality LLC accepted the proposal',
    time: 'Yesterday',
    unread: false,
    to: 'reem',
  },
]
export const relations = ['Employee', 'Spouse', 'Son', 'Daughter']
export const genders = ['Male', 'Female']
export const maritalStatuses = ['Single', 'Married']
export const memberTypes = ['HSB', 'LSB']
export const categoryLetters = ['A', 'B', 'C', 'D', 'E', 'F']
export const memberOptions = (e: number) => extraBenefits.find((t) => e >= t.from && e <= t.to)
