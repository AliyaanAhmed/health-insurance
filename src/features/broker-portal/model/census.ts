import {
  categoryLetters,
  genders,
  maritalStatuses,
  memberTypes,
  relations,
} from '../data/demoQuotes'
import { ageOn, parseDateOfBirth } from '../lib/formatters'
import { commissionOptions } from '../data/planCatalog'
import type { CensusMember } from './types'

export function pricingGender(e: Pick<CensusMember, 'gender' | 'marital'>) {
  return e.gender === 'Male' ? 'Male' : e.marital === 'Married' ? 'Married Female' : 'Single Female'
}
export function validateCensus(e: readonly CensusMember[], t: number) {
  const r: Record<string, Partial<Record<keyof CensusMember, string>>> = {}
  const a = categoryLetters.slice(0, t)
  const s = new Set(e.filter((d) => d.relation === 'Employee').map((d) => d.employeeNo))
  const i = (d: string, u: keyof CensusMember, m: string) => {
    ;(r[d] || (r[d] = {}))[u] = m
  }
  e.forEach((d) => {
    if (!d.employeeNo) {
      i(d.id, 'employeeNo', 'Employee No is required')
    }
    if (!d.name) {
      i(d.id, 'name', 'Name is required')
    }
    if (!relations.includes(d.relation)) {
      i(
        d.id,
        'relation',
        `"${d.relation || ''}" is not a valid relation (Employee, Spouse, Son, Daughter)`,
      )
    }
    if (d.dob) {
      if (!parseDateOfBirth(d.dob)) {
        i(d.id, 'dob', 'Use DD-MM-YYYY')
      }
    } else {
      i(d.id, 'dob', 'Date of birth is missing')
    }
    if (!genders.includes(d.gender)) {
      i(d.id, 'gender', 'Gender must be Male or Female')
    }
    if (!maritalStatuses.includes(d.marital)) {
      i(d.id, 'marital', 'Marital status must be Single or Married')
    }
    if (!a.includes(d.category)) {
      i(d.id, 'category', `Category must be ${a.join(', ')} (quote has ${t})`)
    }
    if (!memberTypes.includes(d.memberType)) {
      i(d.id, 'memberType', 'Member type must be HSB or LSB')
    }
    if (d.relation && d.relation !== 'Employee' && d.employeeNo && !s.has(d.employeeNo)) {
      i(d.id, 'employeeNo', 'Dependant has no matching employee row')
    }
  })
  const c = []
  const o = e.filter((d) => !d.nationality).length
  if (o) {
    c.push(`${o} row${o > 1 ? 's' : ''} missing nationality (not blocking)`)
  }
  return { errors: r, warnings: c, blocking: Object.keys(r).length }
}
export function summarizeCensus(e: readonly CensusMember[], t: Date | null) {
  const a = e.filter((l) => parseDateOfBirth(l.dob)).map((l) => ageOn(parseDateOfBirth(l.dob), t))
  const s = a.length ? a.reduce((l, c) => l + c, 0) / a.length : 0
  const i = (l: keyof CensusMember) =>
    e.reduce<Record<string, number>>(
      (c, o) => ({ ...c, [o[l] || '—']: (c[o[l] || '—'] || 0) + 1 }),
      {},
    )
  return {
    total: e.length,
    avgAge: s,
    over60: a.filter((l) => l > commissionOptions).length,
    gender: i('gender'),
    relation: i('relation'),
    category: i('category'),
    memberType: i('memberType'),
  }
}
