import { emirates } from '../data/planCatalog'

export type QuotePrefill = { company: string; emirate: string; startDate: string }

export function readQuotePrefill(value: unknown): QuotePrefill | undefined {
  if (!value || typeof value !== 'object' || !('quotePrefill' in value)) return
  const prefill = value.quotePrefill
  if (!prefill || typeof prefill !== 'object') return
  if (!('company' in prefill) || !('emirate' in prefill) || !('startDate' in prefill)) return
  if (
    typeof prefill.company !== 'string' ||
    typeof prefill.emirate !== 'string' ||
    typeof prefill.startDate !== 'string'
  )
    return
  if (
    !prefill.company.trim() ||
    !emirates.includes(prefill.emirate) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(prefill.startDate)
  )
    return
  return { company: prefill.company.trim(), emirate: prefill.emirate, startDate: prefill.startDate }
}
