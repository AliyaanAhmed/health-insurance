import type { UploadedPlan } from '../features/plans/model/customPlan'

export interface CensusMember {
  id: string
  employeeNo: string
  name: string
  relation: string
  dob: string
  gender: string
  marital: string
  nationality: string
  visaEmirate: string
  category: string
  memberType: string
}

export interface QuoteCategory {
  letter: string
  emirate: string
  planId: string
  benefits: Record<string, string>
  optional: Record<string, boolean>
}

export interface PricingDraft {
  industry: string
  startDate: Date | null
  categories: QuoteCategory[]
  commissionPct?: number | ''
}

export interface QuotePlanAmount {
  id: string
  category: string | null
  line: string
  name: string
  provider?: string
  coverage?: string
  annual: number | null
}

export interface QuotePlanSnapshot {
  generated: QuotePlanAmount[]
  finalized: QuotePlanAmount[]
}

export interface QuoteContact {
  name: string
  title: string
  email: string
  phone: string
}

export interface QuoteAddress {
  line: string
  area: string
  emirate: string
  poBox: string
}

export interface QuoteAttachment {
  name: string
  size: string
  type?: string
}

export interface QuoteDraft extends PricingDraft {
  aiSettings?: { planBudget?: string; planPriority?: string; dependantBudget?: string }
  id?: string
  status?: string
  version?: number
  versionBumped?: boolean
  productGroup?: string
  company: string
  tradeLicence: string
  licenceExpiry: Date | null
  website: string
  regEmirate: string
  address: QuoteAddress
  contact: QuoteContact
  endDate: Date | null
  categoryCount: number
  totalEmployees: number | ''
  eligibleEmployees: number | ''
  lines: string[]
  previouslyInsured: boolean
  previousInsurer: string
  previousPolicyEnd: Date | null
  salesAgent: string
  commissionPct: number | ''
  dependantContribution: { mode: string; value: number }
  census: CensusMember[]
  censusFile: { name: string; size: number } | null
  censusImport?: { headers: string[]; rows: string[][]; mapping: string[] }
  mappingConfirmed?: boolean
  censusValidationStarted?: boolean
  notes: string
  attachments: QuoteAttachment[]
  declaration: boolean
  lifeOption?: string | null
  uploadedPlans?: UploadedPlan[]
  planSnapshot?: QuotePlanSnapshot
  step: number
  maxStep: number
  newVersion?: boolean
}

export type UpdateQuoteDraft = (
  update: Partial<QuoteDraft> | ((draft: QuoteDraft) => QuoteDraft),
) => void
export interface QuoteStepProps {
  draft: QuoteDraft
  update: UpdateQuoteDraft
  showErrors?: boolean
}

export type DemoView = 'normal' | 'empty' | 'error' | 'loading'
export type BrokerRole = 'broker' | 'assistant' | 'underwriter'
export type BrokerLanguage = 'en' | 'ar'
