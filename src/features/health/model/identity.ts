import { ageOf, countryCodes, countryName, personErrors, relationshipLabels } from './healthInquiry'
import type { Draft, Person } from './healthInquiry'

export const APPLICANT_ID = 'applicant'
export function identityPeople(draft: Draft) {
  return [
    { id: APPLICANT_ID, name: draft.applicant.fullName, role: 'Applicant' },
    ...(draft.coverageTarget === 'self' ? [] : draft.members).map((member) => ({
      id: member.id,
      name: member.fullName,
      role: relationshipLabels[member.relationship],
    })),
  ]
}
export function missingIdentityRoles(draft: Draft) {
  if (draft.entryMethod !== 'emirates-id') return 'No File Attached'
  return [
    ...new Set(
      identityPeople(draft)
        .filter((p) => !draft.identityFiles?.[p.id])
        // Preserve the exact role text requested for the Dataverse flow contract.
        .map((p) =>
          p.role === 'Spouse'
            ? 'Spouce'
            : p.role === 'Child'
              ? 'Children'
              : p.role === 'Parent'
                ? 'Parents'
                : p.role,
        ),
    ),
  ].join(', ')
}
export function identityManifest(draft: Draft) {
  return identityPeople(draft).map((p) => ({
    memberId: p.id,
    role: p.role,
    fileName: draft.identityFiles?.[p.id]?.name ?? null,
  }))
}
function dateValue(value: string) {
  const match = value.match(/\b(\d{4})[-/.](\d{2})[-/.](\d{2})\b/)
  if (match)
    return ageOf(`${match[1]}-${match[2]}-${match[3]}`) !== null
      ? `${match[1]}-${match[2]}-${match[3]}`
      : ''
  const dayFirst = value.match(/\b(\d{2})[-/.](\d{2})[-/.](\d{4})\b/)
  if (!dayFirst) {
    const namedMonth = value.match(
      /\b(\d{1,2})[- /](JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[- /](\d{4})\b/i,
    )
    if (!namedMonth) return ''
    const month =
      ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].indexOf(
        namedMonth[2].toUpperCase(),
      ) + 1
    const iso = `${namedMonth[3]}-${String(month).padStart(2, '0')}-${namedMonth[1].padStart(2, '0')}`
    return ageOf(iso) === null ? '' : iso
  }
  const iso = `${dayFirst[3]}-${dayFirst[2]}-${dayFirst[1]}`
  return ageOf(iso) === null ? '' : iso
}
/** Prefill English-labelled name, DOB and applicant nationality; other fields stay manual. */
export function parseIdentityText(raw: string): {
  person: Partial<Pick<Person, 'fullName' | 'dateOfBirth'>>
  nationalityCode?: string
} {
  const text = raw.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632)).replace(/\r/g, '')
  if (/vehicle licen[cs]e|driving licen[cs]e|رخصة مركبة|رخصة قيادة/i.test(text))
    throw new Error('This looks like a different document. Please choose an Emirates ID.')
  if (
    !/emirates\s*id|identity\s*(?:card|number)|resident\s*identity|بطاقة\s*(?:الهوية|هوية)|الهوية|784[-\s]?\d{4}/i.test(
      text,
    )
  )
    throw new Error(
      'An Emirates ID could not be identified. Try a clearer copy or continue manually.',
    )
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  const valueAfter = (label: RegExp) => {
    const i = lines.findIndex((line) => label.test(line))
    if (i < 0) return ''
    const remainder = lines[i]
      .replace(label, '')
      .replace(/^\s*[:：-]\s*/, '')
      .trim()
    if (remainder) return remainder
    const next = lines.slice(i + 1).find((line) => /[a-z0-9]/i.test(line)) ?? ''
    // Do not consume another field when the requested value is absent.
    return /^(?:nationality|sex|gender|date\s*of|issuing|expiry|signature|id\s*number|name)\b/i.test(
      next,
    )
      ? ''
      : next
  }
  const nameText = valueAfter(/^(?:full\s*name\b|name\b)\s*[:：]?/i)
  const fullName =
    nameText
      .split('\n')
      .find(
        (line) =>
          /^[a-z][a-z .'’-]{2,149}$/i.test(line) &&
          !/^(nationality|sex|gender|date|occupation|signature|card|id number)/i.test(line),
      ) ?? ''
  const dob = dateValue(valueAfter(/^(?:date\s*of\s*birth|birth\s*date|d\.?o\.?b\.?)\s*[:：]?/i))
  const nationality = valueAfter(/^nationality\b\s*[:：]?/i).trim().toLowerCase()
  const nationalityCode = countryCodes.find(
    (code) => code.toLowerCase() === nationality || countryName(code).toLowerCase() === nationality,
  )
  return {
    ...(nationalityCode ? { nationalityCode } : {}),
    person: {
      ...(fullName ? { fullName } : {}),
      ...(dob ? { dateOfBirth: dob } : {}),
    },
  }
}
export function applyIdentity(
  draft: Draft,
  id: string,
  extracted: ReturnType<typeof parseIdentityText>,
): Draft {
  if (id === APPLICANT_ID)
    return {
      ...draft,
      ...(extracted.nationalityCode ? { nationalityCode: extracted.nationalityCode } : {}),
      applicant: { ...draft.applicant, ...extracted.person },
    }
  return {
    ...draft,
    members: draft.members.map((member) => {
      if (member.id !== id) return member
      const updated = { ...member, ...extracted.person }
      const saved = Object.keys(personErrors(updated)).length === 0
      return {
        ...updated,
        saved,
        confirmedDetails: saved
          ? { fullName: updated.fullName, dateOfBirth: updated.dateOfBirth, gender: updated.gender }
          : undefined,
      }
    }),
  }
}
