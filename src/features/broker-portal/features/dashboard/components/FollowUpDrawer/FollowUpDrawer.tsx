import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CloudUploadIcon } from '../../../../components/icons'
import { formatAed } from '../../../../lib/formatters'
import { validateCensus } from '../../../../model/census'
import { useBroker } from '../../../../state/BrokerProvider'
import { useToast } from '../../../../components/ui/ToastProvider'
import type { FollowUp } from '../../dashboardModel'
import { DashboardDrawer } from '../DashboardDrawer/DashboardDrawer'

export function FollowUpDrawer({ action, onClose }: { action: FollowUp; onClose: () => void }) {
  const { quote, kind } = action
  const { updateQuote } = useBroker()
  const notify = useToast()
  const navigate = useNavigate()
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState('')
  if (kind === 'quote' || kind === 'maf') {
    return (
      <DashboardDrawer
        eyebrow={kind === 'maf' ? 'Member application forms' : 'Quote completion'}
        title={action.title}
        onClose={onClose}
        primary={
          <Link
            className="bd-primary"
            to={kind === 'maf' ? `/quotes/${quote.id}?tab=maf` : `/quotes/${quote.id}/edit`}
          >
            {kind === 'maf' ? 'Open member forms' : 'Continue quote'}
          </Link>
        }
      >
        <p>{quote.company}</p>
        <p>
          {kind === 'maf'
            ? 'Review member form progress and complete the pending follow-up.'
            : 'Continue from the saved quote to complete the outstanding information.'}
        </p>
      </DashboardDrawer>
    )
  }
  if (kind === 'census') {
    const invalid = validateCensus(quote.census, quote.categoryCount).blocking
    const completed = quote.census.length - invalid
    const total = quote.census.length || quote.estMembers
    return (
      <DashboardDrawer
        eyebrow="Census completion"
        title={`Fix census — ${quote.company}`}
        onClose={onClose}
        primary={
          <Link className="bd-primary" to={`/quotes/${quote.id}/edit`}>
            Save &amp; validate census
          </Link>
        }
      >
        <p>
          {invalid
            ? `${invalid} census rows need attention before pricing can be finalized.`
            : 'Complete the member census before pricing can be finalized.'}
        </p>
        <div className="bd-drawer-details bd-census-progress">
          <div>
            <span>Completed members</span>
            <strong>
              {completed} / {total}
            </strong>
          </div>
          <progress max={Math.max(total, 1)} value={completed} aria-label="Completed members" />
        </div>
      </DashboardDrawer>
    )
  }
  if (kind === 'renewal') {
    return (
      <DashboardDrawer
        eyebrow="Renewal review"
        title={`Renewal review — ${quote.company}`}
        onClose={onClose}
        primary={
          <Link className="bd-primary" to={`/quotes/${quote.id}/edit`}>
            Generate renewal quote
          </Link>
        }
      >
        <p>
          Review current census and claims experience to issue an updated renewal quote before
          expiry.
        </p>
        <dl className="bd-drawer-details">
          <div>
            <dt>Current members</dt>
            <dd>{quote.pricing?.members ?? quote.estMembers} covered</dd>
          </div>
          <div>
            <dt>Expiring premium</dt>
            <dd>{formatAed(quote.pricing?.total, { dp: 0 })}</dd>
          </div>
        </dl>
      </DashboardDrawer>
    )
  }

  const selectFiles = (selection: FileList | null) => {
    const incoming = Array.from(selection ?? [])
    if (
      incoming.some(
        (file) => !/\.(pdf|jpe?g|png)$/i.test(file.name) || file.size > 10 * 1024 * 1024,
      )
    ) {
      setFiles([])
      setError('Select PDF, JPG, or PNG files up to 10 MB each.')
      return
    }
    setError('')
    setFiles(incoming)
  }
  const submit = () => {
    updateQuote(quote.id, {
      attachments: [
        ...quote.attachments,
        ...files.map((file) => ({
          name: file.name,
          size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
          type: 'MAF',
        })),
      ],
    })
    notify('MAF documents added to the quote')
    navigate(`/quotes/${quote.id}?tab=documents`)
  }
  return (
    <DashboardDrawer
      eyebrow="MAF upload"
      title={`Upload MAF forms — ${quote.company}`}
      onClose={onClose}
      primary={
        <button type="button" className="bd-primary" disabled={!files.length} onClick={submit}>
          Submit MAF forms
        </button>
      }
    >
      <p>Upload the pending Medical Application Forms (PDF, JPG, or PNG) for underwriting.</p>
      <label
        className="bd-upload"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          selectFiles(event.dataTransfer.files)
        }}
      >
        <CloudUploadIcon aria-hidden />
        <strong>Drop MAF files here or browse</strong>
        <small>Max 10 MB per file</small>
        <input
          className="sr-only"
          aria-label="Select MAF files"
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(event) => selectFiles(event.target.files)}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      {files.length > 0 && (
        <ul>
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`}>{file.name}</li>
          ))}
        </ul>
      )}
    </DashboardDrawer>
  )
}
