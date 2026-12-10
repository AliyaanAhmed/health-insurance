import type { CensusMember } from '../../../model/types'
import { canonicalColumns } from './aiSuggestions'

export const censusFields = [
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
] as const

export type CensusImport = { headers: string[]; rows: string[][]; mapping: string[] }
export const ignoreColumn = 'Ignore this column'

export function parseCensusCsv(text: string) {
  const rows: string[][] = []
  let row: string[] = []
  let value = ''
  let quoted = false
  const input = text.replace(/^\uFEFF/, '') + '\n'
  for (let index = 0; index < input.length; index++) {
    const char = input[index]
    if (char === '"') {
      if (quoted && input[index + 1] === '"') {
        value += '"'
        index++
      } else quoted = !quoted
    } else if (!quoted && (char === ',' || char === '\n')) {
      row.push(value.trim())
      value = ''
      if (char === '\n') {
        if (row.some(Boolean)) rows.push(row)
        row = []
      }
    } else value += char
  }
  if (quoted) throw new Error('A CSV value has an unclosed quote.')
  return rows
}

const aliases = [
  ['employee number', 'employee id', 'emp no', 'emp id'],
  ['full name', 'name', 'member name'],
  ['relationship'],
  ['dob', 'd o b', 'birth date', 'date of birth dd mm yyyy'],
  ['sex'],
  ['marital'],
  ['country'],
  ['visa emirate', 'emirate'],
  ['cat', 'plan category'],
  ['member type', 'hsb lsb', 'salary band'],
]
const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

export function prepareCensusImport([headers, ...rows]: string[][]): CensusImport {
  if (!headers?.some(Boolean) || !rows.length)
    throw new Error('Add a header row and at least one member.')
  const used = new Set<string>()
  const mapping = headers.map((header) => {
    const name = normalize(header)
    const field = canonicalColumns
      .slice(0, censusFields.length)
      .find((column, index) => normalize(column) === name || aliases[index].includes(name))
    if (!field || used.has(field)) return ignoreColumn
    used.add(field)
    return field
  })
  return { headers, rows, mapping }
}

export function mapCensusRows({ rows, mapping }: CensusImport): CensusMember[] {
  return rows.map((row, index) => {
    const values = censusFields.map((field, column) => {
      const value = row[mapping.indexOf(canonicalColumns[column])] ?? ''
      if (field === 'category') return value.replace(/^category\s*/i, '').toUpperCase()
      if (field === 'dob') return value.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3-$2-$1')
      return value
    })
    return {
      id: `csv${index}`,
      ...Object.fromEntries(censusFields.map((field, i) => [field, values[i]])),
    } as CensusMember
  })
}
