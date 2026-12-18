import {
  categoryLetters,
  genders,
  maritalStatuses,
  memberTypes,
  relations,
} from '../../../data/demoQuotes'
import { useToast } from '../../../components/ui/ToastProvider'
import * as React from 'react'
import type { CensusMember, QuoteStepProps } from '../../../model/types'

type CensusField = Exclude<keyof CensusMember, 'id'>
import { validateCensus } from '../../../model/census'
import { downloadText } from '../../../lib/downloads'
import { censusTemplateCsv, censusTemplateFileName } from '../model/censusTemplate'
import { CensusSummary } from './components/CensusWorkspace/CensusSummary'
import { Card, FileUpload } from '../../../components/ui/PageLayout'
import { Button } from '../../../components/ui/Button'
import { Checkbox } from '../../../components/ui/Fields'
import {
  CheckIcon,
  ChevronDownIcon,
  InfoIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
  TriangleExclamationPointIcon,
} from '../../../components/icons'
import { Pagination } from '../../../components/ui/Navigation'
import { mapCensusRows, parseCensusCsv, prepareCensusImport } from '../model/censusImport'
import { CensusValidationCounts } from './components/CensusWorkspace/CensusValidationCounts'
import { CensusEntry } from './components/CensusWorkspace/CensusWorkspace'
const censusColumns = [
  'Employee No',
  'Employee Name',
  'Relation',
  'Date of Birth (DD-MM-YYYY)',
  'Gender',
  'Marital Status',
  'Nationality',
  'Visa Issuance Emirate',
  'Category',
  'Member Type (HSB/LSB)',
]
const templateColumnCount: CensusField[] = [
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
const censusFields = [
  'Dubai',
  'Abu Dhabi',
  'Sharjah',
  'Ajman',
  'Ras Al Khaimah',
  'Fujairah',
  'Umm Al Quwain',
]
const columnWidths = {
  employeeNo: 'min-w-[90px]',
  name: 'min-w-[170px]',
  relation: 'min-w-[110px]',
  dob: 'min-w-[120px]',
  gender: 'min-w-[100px]',
  marital: 'min-w-[105px]',
  nationality: 'min-w-[140px]',
  visaEmirate: 'min-w-[140px]',
  category: 'min-w-[70px]',
  memberType: 'min-w-[80px]',
}

function CensusDropdown({
  label,
  value,
  options,
  error,
  describedBy,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  error?: string
  describedBy?: string
  onChange: (value: string) => void
}) {
  const id = React.useId()
  const menu = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  return (
    <div className="census-manual-select">
      <button
        ref={trigger}
        type="button"
        className={`census-manual-input${error ? ' has-error' : ''}`}
        aria-label={label}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        aria-haspopup="listbox"
        popoverTarget={id}
        onClick={(event) => {
          const anchor = event.currentTarget.getBoundingClientRect()
          const panel = menu.current
          if (!panel) return
          const width = Math.min(Math.max(180, anchor.width), window.innerWidth - 16)
          panel.style.width = width + 'px'
          panel.style.left =
            Math.max(8, Math.min(anchor.left, window.innerWidth - width - 8)) + 'px'
          panel.style.top =
            Math.max(8, Math.min(anchor.bottom + 4, window.innerHeight - 240)) + 'px'
        }}
      >
        <span>{value || 'Select'}</span>
        <ChevronDownIcon aria-hidden />
      </button>
      <div
        ref={menu}
        id={id}
        popover="auto"
        className="census-manual-options"
        role="listbox"
        aria-label={label}
      >
        {options.map((option) => (
          <button
            key={option}
            type="button"
            role="option"
            aria-selected={value === option}
            onClick={() => {
              onChange(option)
              menu.current?.hidePopover()
              trigger.current?.focus()
            }}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

function CensusCell({
  row,
  field,
  error,
  onChange,
}: {
  row: CensusMember
  field: CensusField
  error?: string
  onChange: (value: string) => void
}) {
  const optionSets: Partial<Record<CensusField, string[]>> = {
    relation: relations,
    gender: genders,
    marital: maritalStatuses,
    memberType: memberTypes,
    category: categoryLetters,
    visaEmirate: censusFields,
  }
  const s = optionSets[field]
  const i = `h-8 w-full ${columnWidths[field]} rounded border px-2 text-caption ${row[field] ? 'font-medium text-ink' : ''} ${error ? 'border-danger bg-danger-50' : 'border-transparent bg-transparent hover:border-line focus:border-primary'}`
  const l = `${censusColumns[templateColumnCount.indexOf(field)]}, row ${row.id}`
  const c = error ? `err-${row.id}-${field}` : undefined
  return (
    <td className="border-b border-line px-1 py-1" title={error || undefined}>
      {s ? (
        <CensusDropdown
          label={l}
          value={row[field]}
          options={s}
          error={error}
          describedBy={c}
          onChange={onChange}
        />
      ) : (
        <input
          aria-label={l}
          aria-invalid={!!error}
          aria-describedby={c}
          value={row[field]}
          onChange={(o) => onChange(o.target.value)}
          placeholder={field === 'dob' ? 'DD-MM-YYYY' : ''}
          className={i}
        />
      )}
      {error && (
        <span id={c} className="sr-only">
          {error}
        </span>
      )}
    </td>
  )
}

type ManualCensusField =
  'employeeNo' | 'name' | 'relation' | 'dob' | 'gender' | 'marital' | 'category'

const manualOptions: Partial<Record<ManualCensusField, { value: string; label: string }[]>> = {
  relation: [
    { value: 'Employee', label: 'Employee' },
    { value: 'Spouse', label: 'Spouse' },
    { value: 'Son', label: 'Child' },
  ],
  gender: [
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' },
  ],
  marital: [
    { value: 'Single', label: 'Single' },
    { value: 'Married', label: 'Married' },
  ],
  category: categoryLetters.slice(0, 3).map((value) => ({ value, label: `Cat ${value}` })),
}

function ManualCensusCell({
  row,
  field,
  error,
  onChange,
  onBlur,
}: {
  row: CensusMember
  field: ManualCensusField
  error?: string
  onChange: (value: string) => void
  onBlur: () => void
}) {
  const options = manualOptions[field]
  const menu = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const inputId = React.useId()
  const label =
    field === 'dob'
      ? 'Date of birth'
      : field === 'name'
        ? 'Full name'
        : field === 'employeeNo'
          ? 'Employee number'
          : field
  const value = row[field]
  const displayValue =
    options?.find((option) => option.value === value)?.label ||
    (field === 'relation' && value === 'Daughter' ? 'Child' : value) ||
    'Select'

  return (
    <td className="census-manual-cell">
      {options ? (
        <div className="census-manual-select">
          <button
            id={inputId}
            ref={trigger}
            type="button"
            className={`census-manual-input${error ? ' has-error' : ''}${value ? ' is-filled' : ''}`}
            aria-label={`${label}, ${displayValue}`}
            aria-haspopup="listbox"
            popoverTarget={`${inputId}-options`}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            onBlur={onBlur}
            onClick={(event) => {
              const panel = menu.current
              if (!panel) return
              const anchor = event.currentTarget.getBoundingClientRect()
              const width = Math.max(130, anchor.width)
              panel.style.width = `${width}px`
              panel.style.left = `${Math.max(8, Math.min(anchor.left, window.innerWidth - width - 8))}px`
              panel.style.top = `${Math.max(8, Math.min(anchor.bottom + 4, window.innerHeight - 150))}px`
            }}
          >
            <span>{displayValue}</span>
            <ChevronDownIcon aria-hidden />
          </button>
          <div
            ref={menu}
            id={`${inputId}-options`}
            popover="auto"
            className="census-manual-options"
            role="listbox"
            aria-labelledby={inputId}
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={value === option.value}
                onClick={() => {
                  onChange(option.value)
                  menu.current?.hidePopover()
                  trigger.current?.focus()
                  onBlur()
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <input
          id={inputId}
          type="text"
          inputMode={field === 'dob' ? 'numeric' : undefined}
          aria-label={label}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          placeholder={
            field === 'dob' ? 'DD-MM-YYYY' : field === 'employeeNo' ? 'e.g. E001' : 'Enter name'
          }
          value={value}
          onChange={(event) =>
            onChange(field === 'dob' ? formatCensusDate(event.target.value) : event.target.value)
          }
          onBlur={onBlur}
          className={`census-manual-input${error ? ' has-error' : ''}${value ? ' is-filled' : ''}`}
        />
      )}
      {error && (
        <span id={`${inputId}-error`} className="sr-only">
          {error}
        </span>
      )}
    </td>
  )
}

function formatCensusDate(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 2) return digits
  if (digits.length <= 4) return `${digits.slice(0, 2)}-${digits.slice(2)}`
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`
}

function blankManualMember(id: string): CensusMember {
  return {
    id,
    employeeNo: '',
    name: '',
    relation: '',
    dob: '',
    gender: '',
    marital: '',
    nationality: '',
    visaEmirate: '',
    category: '',
    memberType: 'HSB',
  }
}

function ManualCensusWorkspace({
  rows,
  errors,
  blocking,
  showAllErrors,
  showErrorsOnly,
  touched,
  dismissedIssues,
  onAddRow,
  onToggleErrors,
  onBlur,
  onDismissIssue,
  onChangeCell,
  onRemoveRow,
}: {
  rows: CensusMember[]
  errors: Record<string, Partial<Record<keyof CensusMember, string>>>
  blocking: number
  showAllErrors: boolean
  showErrorsOnly: boolean
  touched: Set<string>
  dismissedIssues: Set<string>
  onAddRow: () => void
  onToggleErrors: () => void
  onBlur: (rowId: string, field: ManualCensusField) => void
  onDismissIssue: (key: string) => void
  onChangeCell: (rowId: string, field: ManualCensusField, value: string) => void
  onRemoveRow: (rowId: string) => void
}) {
  const fields: { key: ManualCensusField; label: string }[] = [
    { key: 'employeeNo', label: 'Emp No' },
    { key: 'name', label: 'Full name' },
    { key: 'relation', label: 'Relation' },
    { key: 'dob', label: 'Date of birth' },
    { key: 'gender', label: 'Gender' },
    { key: 'marital', label: 'Marital status' },
    { key: 'category', label: 'Category' },
  ]
  const displayRows = showErrorsOnly ? rows.filter((row) => errors[row.id]) : rows
  const issues = rows.flatMap((row, index) =>
    fields.flatMap(({ key, label }) => {
      const message = errors[row.id]?.[key]
      const issueKey = `${row.id}:${key}`
      const visible = showAllErrors || touched.has(issueKey)
      return message && visible && !dismissedIssues.has(issueKey)
        ? [{ row, index, field: key, label, message, issueKey }]
        : []
    }),
  )

  return (
    <>
      <section className="census-manual-card">
        <header className="census-manual-card-head">
          <div>
            <h2>Census</h2>
            <p>
              Manual entry · {rows.length} {rows.length === 1 ? 'row' : 'rows'}
            </p>
          </div>
          <div className="census-manual-actions">
            <button
              type="button"
              className={`census-manual-pill${showErrorsOnly ? ' is-active' : ''}`}
              aria-pressed={showErrorsOnly}
              onClick={onToggleErrors}
            >
              {showErrorsOnly ? <CheckIcon aria-hidden /> : null}
              Show errors only
            </button>
            <button type="button" className="census-add-row" onClick={onAddRow}>
              <PlusIcon aria-hidden /> Add row
            </button>
          </div>
        </header>
        <div className="census-manual-table-wrap">
          <table className="census-manual-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                {fields.map(({ key, label }) => (
                  <th key={key} scope="col">
                    {label}
                  </th>
                ))}
                <th scope="col">
                  <span className="sr-only">Remove row</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row) => {
                const index = rows.indexOf(row)
                return (
                  <tr key={row.id}>
                    <td className="census-manual-rownum">{index + 1}</td>
                    {fields.map(({ key }) => {
                      const error = errors[row.id]?.[key]
                      return (
                        <ManualCensusCell
                          key={key}
                          row={row}
                          field={key}
                          error={
                            showAllErrors || touched.has(`${row.id}:${key}`) ? error : undefined
                          }
                          onChange={(value) => onChangeCell(row.id, key, value)}
                          onBlur={() => onBlur(row.id, key)}
                        />
                      )
                    })}
                    <td className="census-manual-remove">
                      {index > 0 && (
                        <button
                          type="button"
                          aria-label={`Remove row ${index + 1}`}
                          onClick={() => onRemoveRow(row.id)}
                        >
                          <TrashIcon aria-hidden />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
              {displayRows.length === 0 && (
                <tr>
                  <td colSpan={9} className="census-manual-empty">
                    No rows with errors.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {issues.length > 0 && (
        <section className="census-ai-card" aria-label="Census suggestions">
          <header>
            <span className="census-ai-badge">
              <SparklesIcon aria-hidden /> AI suggestions
            </span>
            <p>Resolve these details before pricing your quote.</p>
          </header>
          <ul>
            {issues.slice(0, 6).map((issue) => {
              const childRelation =
                issue.field === 'relation' && issue.row.relation.toLowerCase() === 'wife'
              return (
                <li key={issue.issueKey}>
                  <div>
                    <strong>
                      Row {issue.index + 1}: {issue.label}
                    </strong>
                    <span>{issue.message}</span>
                  </div>
                  <div className="census-issue-actions">
                    {childRelation && (
                      <button
                        type="button"
                        onClick={() => onChangeCell(issue.row.id, 'relation', 'Spouse')}
                      >
                        Apply Spouse
                      </button>
                    )}
                    <details>
                      <summary>Why?</summary>
                      <p>{issue.label} is used to validate the census before plan pricing.</p>
                    </details>
                    <button type="button" onClick={() => onDismissIssue(issue.issueKey)}>
                      Dismiss
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      {blocking === 0 && rows.length > 0 && (
        <div className="census-valid-strip" role="status">
          <CheckIcon aria-hidden /> All entered rows are valid.
        </div>
      )}
    </>
  )
}
export function CensusStep({ draft, update, showErrors = false }: QuoteStepProps) {
  const r = useToast()
  const [a, s] = React.useState(draft.censusFile)
  const [i, l] = React.useState<'idle' | 'uploading' | 'done' | 'error'>(
    draft.censusFile ? 'done' : 'idle',
  )
  const [d, u] = React.useState('')
  const [m, f] = React.useState(false)
  const [entryMode, setEntryMode] = React.useState<'choice' | 'manual' | 'file'>(() =>
    draft.censusFile ? 'file' : draft.census.length ? 'manual' : 'choice',
  )
  const [touched, setTouched] = React.useState<Set<string>>(() => new Set())
  const [showErrorsOnly, setShowErrorsOnly] = React.useState(false)
  const [dismissedIssues, setDismissedIssues] = React.useState<Set<string>>(() => new Set())
  const [categoryFilter, setCategoryFilter] = React.useState('')
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const uploadInput = React.useRef<HTMLInputElement>(null)
  const uploadGeneration = React.useRef(0)
  React.useEffect(
    () => () => {
      uploadGeneration.current++
    },
    [],
  )
  const [v, b] = React.useState(draft.census.length ? 'grid' : null)
  const _ = React.useMemo(
    () => validateCensus(draft.census, draft.categoryCount),
    [draft.census, draft.categoryCount],
  )
  const Q = draft.census.filter(
    (member) =>
      (!m || _.errors[member.id]) && (!categoryFilter || member.category === categoryFilter),
  )
  const pageCount = Math.max(1, Math.ceil(Q.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleRows = Q.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const re = (I: CensusMember[]) => update({ census: I })
  async function uploadCensus(file: File | null, uploadError?: string) {
    if (uploadError) {
      u(uploadError)
      return
    }
    if (file && (!/\.(xlsx|csv)$/i.test(file.name) || file.size > 5 * 1024 * 1024)) {
      u('Choose an .xlsx or .csv file up to 5 MB.')
      return
    }
    if (i === 'uploading') return
    const generation = ++uploadGeneration.current
    const fileInfo = file
      ? { name: file.name, size: file.size }
      : { name: censusTemplateFileName, size: censusTemplateCsv.length }
    u('')
    s(fileInfo)
    l('uploading')
    try {
      let sheet: string[][]
      if (!file) {
        sheet = parseCensusCsv(censusTemplateCsv)
      } else if (file.name.toLowerCase().endsWith('.csv')) {
        sheet = parseCensusCsv(await file.text())
      } else {
        const { default: readSpreadsheet } = await import('read-excel-file')
        sheet = (await readSpreadsheet(file))
          .map((row) =>
            row.map((cell) =>
              cell instanceof Date ? cell.toISOString().slice(0, 10) : String(cell ?? ''),
            ),
          )
          .filter((row) => row.some(Boolean))
      }
      const source = prepareCensusImport(sheet)
      const members = mapCensusRows(source)
      if (generation !== uploadGeneration.current) return
      update({
        census: members,
        censusFile: fileInfo,
      })
      l('done')
      setEntryMode('file')
      b('grid')
      setCategoryFilter('')
      setPage(1)
      f(false)
      r(`Census uploaded: ${members.length} rows`)
    } catch (error) {
      if (generation !== uploadGeneration.current) return
      s(draft.censusFile)
      l(draft.censusFile ? 'done' : 'error')
      u(error instanceof Error ? error.message : 'Could not read the census file.')
    }
  }
  const te = () => {
    downloadText(censusTemplateFileName, `\uFEFF${censusTemplateCsv}`)
    r('Census template downloaded (CSV)', 'info')
  }
  const startManualEntry = () => {
    setEntryMode('manual')
    b('grid')
    f(false)
    if (!draft.census.length) {
      update({
        census: [blankManualMember(`manual-${Date.now()}`)],
        censusValidationStarted: false,
      })
    }
  }
  const addManualRow = () => {
    update({ census: [...draft.census, blankManualMember(`manual-${Date.now()}`)] })
  }
  const $ = () => {
    f(false)
    setCategoryFilter('')
    setPage(Math.floor(draft.census.length / pageSize) + 1)
    re([
      ...draft.census,
      {
        id: `n${Date.now()}`,
        employeeNo: '',
        name: '',
        relation: 'Employee',
        dob: '',
        gender: 'Male',
        marital: 'Single',
        nationality: '',
        visaEmirate: 'Dubai',
        category: 'A',
        memberType: 'HSB',
      },
    ])
    b('grid')
  }
  return (
    <div className="census-workspace">
      <input
        ref={uploadInput}
        type="file"
        accept=".xlsx,.csv"
        hidden
        aria-label="Upload census file"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) {
            if (file.size > 5 * 1024 * 1024) u('File must be 5 MB or smaller.')
            else void uploadCensus(file)
          }
          event.target.value = ''
        }}
      />
      {entryMode === 'choice' && (
        <CensusEntry
          columns={censusColumns}
          onDownload={te}
          onUpload={() => uploadInput.current?.click()}
          onManual={startManualEntry}
        />
      )}
      {entryMode === 'manual' && (
        <div className="census-manual-mode-bar">
          <div>
            <span className="census-pill">Manual entry</span>
            <h2>Manual Census Entry</h2>
            <p>Enter each employee and dependant. Your rows are saved as you work.</p>
          </div>
          <button
            type="button"
            className="census-switch-upload"
            onClick={() => setEntryMode('choice')}
          >
            Switch to file upload
          </button>
        </div>
      )}
      {entryMode !== 'manual' && a && (
        <div className={a ? 'census-upload-file' : 'census-upload-empty'}>
          <FileUpload
            file={a}
            status={i}
            progress={i === 'done' ? 100 : 0}
            uploadedLabel={`Uploaded · ${draft.census.length} rows`}
            hint="Accepted formats: .xlsx, .csv · Max file size 5 MB"
            onFile={uploadCensus}
            onRemove={() => {
              if (i === 'uploading') return
              s(null)
              l('idle')
              u('')
              update({
                census: [],
                censusFile: null,
              })
              setEntryMode('choice')
              b(null)
            }}
          />
          {d && (
            <p role="alert" className="mt-2 text-caption text-danger">
              {d}
            </p>
          )}
        </div>
      )}
      {!a && d && (
        <p role="alert" className="text-caption text-danger">
          {d}
        </p>
      )}
      {entryMode === 'file' && a && i === 'done' && <CensusSummary draft={draft} />}
      {entryMode !== 'choice' && (
        <CensusValidationCounts
          total={draft.census.length}
          errors={_.blocking}
          warnings={_.warnings.length}
          revealed={entryMode === 'file' || showErrors || !!draft.censusValidationStarted}
        />
      )}
      {entryMode === 'manual' && (
        <ManualCensusWorkspace
          rows={draft.census}
          errors={_.errors}
          blocking={_.blocking}
          showAllErrors={showErrors || showErrorsOnly}
          showErrorsOnly={showErrorsOnly}
          touched={touched}
          dismissedIssues={dismissedIssues}
          onAddRow={addManualRow}
          onToggleErrors={() => {
            setShowErrorsOnly((current) => !current)
            update({ censusValidationStarted: true })
          }}
          onBlur={(rowId, field) => {
            setTouched((current) => new Set(current).add(`${rowId}:${field}`))
            update({ censusValidationStarted: true })
          }}
          onDismissIssue={(key) => setDismissedIssues((current) => new Set(current).add(key))}
          onChangeCell={(rowId, field, value) =>
            update({
              census: draft.census.map((row) =>
                row.id === rowId ? { ...row, [field]: value } : row,
              ),
            })
          }
          onRemoveRow={(rowId) =>
            update({ census: draft.census.filter((row) => row.id !== rowId) })
          }
        />
      )}
      {entryMode === 'file' && draft.census.length > 0 && (
        <>
          {(_.blocking > 0 || _.warnings.length > 0) && (
            <div className="census-status-pills" aria-label="Census validation status">
              {_.blocking > 0 && (
                <div className="census-status-pill census-status-error" role="status">
                  <InfoIcon aria-hidden />
                  <span>
                    {_.blocking} {_.blocking === 1 ? 'row needs' : 'rows need'} attention
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      f(!m)
                      setCategoryFilter('')
                      setPage(1)
                    }}
                  >
                    {m ? 'Show all rows' : 'Review errors'}
                  </button>
                </div>
              )}
              {_.warnings.map((warning) => (
                <div
                  className="census-status-pill census-status-warning"
                  key={warning}
                  role="status"
                >
                  <TriangleExclamationPointIcon aria-hidden />
                  <span>{warning}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
      {v === 'grid' && entryMode === 'file' && (
        <Card
          className="census-roster-card"
          title="Census"
          subtitle={a ? a.name : 'Manual entry'}
          bodyClass="p-0"
          actions={
            <>
              <Checkbox
                label="Show errors only"
                checked={m}
                onChange={(checked) => {
                  f(checked)
                  setCategoryFilter('')
                  setPage(1)
                }}
              />
              <Button size="sm" variant="secondary" icon={PlusIcon} onClick={$}>
                {'Add row'}
              </Button>
            </>
          }
        >
          {m ? (
            <div className="census-inline-review" aria-label="Rows needing attention">
              {visibleRows.map((row) => (
                <section key={row.id}>
                  <h3>
                    Row {draft.census.indexOf(row) + 1} ·{' '}
                    {row.name || row.employeeNo || 'Unnamed member'}
                  </h3>
                  <table>
                    <tbody>
                      {templateColumnCount
                        .filter((field) => _.errors[row.id]?.[field])
                        .map((field) => (
                          <tr key={field}>
                            <th scope="row">
                              {censusColumns[templateColumnCount.indexOf(field)]}
                              <span>{_.errors[row.id]?.[field]}</span>
                            </th>
                            <CensusCell
                              row={row}
                              field={field}
                              error={_.errors[row.id]?.[field]}
                              onChange={(value) =>
                                update((current) => ({
                                  ...current,
                                  census: current.census.map((member) =>
                                    member.id === row.id ? { ...member, [field]: value } : member,
                                  ),
                                }))
                              }
                            />
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </section>
              ))}
              {!Q.length && (
                <div className="census-valid-strip" role="status">
                  <CheckIcon aria-hidden /> All entered rows are valid.
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="census-roster-filters" role="group" aria-label="Filter by category">
                {['', ...categoryLetters.slice(0, draft.categoryCount)].map((category) => (
                  <button
                    className="census-pill"
                    key={category}
                    type="button"
                    aria-pressed={categoryFilter === category}
                    onClick={() => {
                      setCategoryFilter(category)
                      setPage(1)
                    }}
                  >
                    {category ? `Category ${category}` : 'All categories'}
                  </button>
                ))}
              </div>
              <div
                className="census-roster-scroll"
                role="region"
                aria-label="Census member table"
                tabIndex={0}
              >
                <table className="census-roster-table">
                  <thead>
                    <tr>
                      <th className="wf-th w-10">{'#'}</th>
                      {censusColumns.map((I) => (
                        <th key={I} className="wf-th">
                          {I.replace(' (DD-MM-YYYY)', '').replace(' (HSB/LSB)', '')}
                        </th>
                      ))}
                      <th className="wf-th w-10">
                        <span className="sr-only">{'Delete'}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.map((I) => (
                      <tr key={I.id} className={_.errors[I.id] ? 'bg-danger-50/40' : ''}>
                        <td className="border-b border-line px-2 text-caption text-muted">
                          {draft.census.indexOf(I) + 1}
                        </td>
                        {templateColumnCount.map((U) => {
                          var j
                          return (
                            <CensusCell
                              key={U}
                              row={I}
                              field={U}
                              error={(j = _.errors[I.id]) == null ? undefined : j[U]}
                              onChange={(z) =>
                                re(draft.census.map((B) => (B.id === I.id ? { ...B, [U]: z } : B)))
                              }
                            />
                          )
                        })}
                        <td className="border-b border-line px-1">
                          <button
                            type="button"
                            aria-label={`Delete row ${draft.census.indexOf(I) + 1}`}
                            onClick={() => re(draft.census.filter((U) => U.id !== I.id))}
                            className="rounded p-1 text-muted hover:bg-primary-soft hover:text-danger"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {Q.length === 0 && (
                      <tr>
                        <td colSpan={12} className="p-6 text-center text-muted">
                          {m ? 'No rows with errors.' : 'No rows yet. Add a row or upload a file.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <Pagination
            page={currentPage}
            pageCount={pageCount}
            onPage={setPage}
            pageSize={pageSize}
            onPageSize={(size) => {
              setPageSize(size)
              setPage(1)
            }}
            total={Q.length}
          />
        </Card>
      )}
    </div>
  )
}
