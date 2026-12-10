import { useEffect, useRef, useState } from 'react'
import {
  CheckCircle,
  IdentificationCard,
  SpinnerGap,
  Trash,
  UploadSimple,
  User,
  WarningCircle,
} from '@phosphor-icons/react'
import type { Inquiry } from '../model/healthInquiry'
import { Modal } from '../../../components/ui/Modal'
import { useLanguage } from '../../../i18n/languageContext'
import { FilePreview } from '../../../components/ui/FilePreview'
import { fileSize } from '../documents/DocumentUpload'
import { identityPeople } from '../model/identity'
import idIllustration from '../../../assets/Emirates ID.png'
import alternateIdIllustration from '../../../assets/EMIRATESID(2).png'
import {
  finishEmiratesUpload,
  FOLLOW_UP_STATUS,
  getHealthRequest,
  identityFileError,
  uploadEmiratesFile,
} from '../services/powerPagesApi'

type UploadItem = {
  file: File
  state: 'selected' | 'uploading' | 'uploaded' | 'failed'
  error?: string
}
const snapshot = (r: Inquiry) => JSON.stringify([r.draft.applicant, r.draft.members])
export function EmiratesIdModal({
  record,
  onClose,
  onUpdated,
}: {
  record?: Inquiry
  onClose: () => void
  onUpdated: (record: Inquiry) => void
}) {
  const { t } = useLanguage()
  const queues = useRef<Record<string, Record<string, UploadItem>>>({})
  const [, render] = useState(0)
  const inFlight = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [stage, setStage] = useState('')
  const [preview, setPreview] = useState<File | null>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const [reveal, setReveal] = useState<string | null>(null)
  const people = record && !record.unreadable ? identityPeople(record.draft) : []
  const queue = record ? (queues.current[record.id] ?? {}) : {}
  const uploaded = people.filter((p) => queue[p.id]?.state === 'uploaded').length
  const allAttached = people.length > 0 && people.every((p) => queue[p.id])
  const update = (id: string, values: Record<string, UploadItem>) => {
    queues.current[id] = values
    render((n) => n + 1)
  }
  useEffect(() => {
    setError('')
    setPreview(null)
    setStage('')
  }, [record?.id])
  useEffect(() => {
    if (!reveal) return
    const frame = requestAnimationFrame(() => {
      const area = scroll.current,
        row = document.getElementById(`followup-id-${reveal}`)
      if (!area || !row) return
      const bounds = row.getBoundingClientRect(),
        viewport = area.getBoundingClientRect()
      if (bounds.bottom > viewport.bottom - 16)
        area.scrollBy({
          top: bounds.bottom - viewport.bottom + 16,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
        })
    })
    return () => cancelAnimationFrame(frame)
  }, [reveal])
  const add = (personId: string, file?: File) => {
    if (!record || !file || inFlight.current || queue[personId]?.state === 'uploaded') return
    const error = identityFileError(file)
    if (error) {
      setError(t(error))
      return
    }
    if (
      Object.entries(queue).some(
        ([id, item]) =>
          id !== personId &&
          item.file.name === file.name &&
          item.file.size === file.size &&
          item.file.lastModified === file.lastModified,
      )
    ) {
      setError(t('This file has already been assigned to another person.'))
      return
    }
    update(record.id, { ...queue, [personId]: { file, state: 'selected' } })
    setReveal(`${personId}-${file.lastModified}`)
    setError('')
  }
  const close = () => {
    if (!inFlight.current) {
      setPreview(null)
      setError('')
      onClose()
    }
  }
  const upload = async () => {
    if (!record || !allAttached || inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError('')
    setPreview(null)
    const id = record.id,
      working = { ...queue }
    try {
      setStage(t('Checking your request'))
      const latest = await getHealthRequest(id)
      if (latest.dataverseStatus === FOLLOW_UP_STATUS.ipcVerification) {
        onUpdated(latest)
        delete queues.current[id]
        onClose()
        return
      }
      if (latest.dataverseStatus !== FOLLOW_UP_STATUS.emiratesIdRequired) {
        onUpdated(latest)
        throw new Error(
          t('This request no longer needs Emirates ID documents. Refresh your requests.'),
        )
      }
      if (snapshot(latest) !== snapshot(record))
        throw new Error(t('The people in this request changed. Refresh before uploading.'))
      for (const [index, p] of people.entries()) {
        if (working[p.id].state === 'uploaded') continue
        setStage(`${t('Uploading')} ${p.name || t(p.role)} · ${index + 1}/${people.length}`)
        working[p.id] = { ...working[p.id], state: 'uploading', error: '' }
        update(id, { ...working })
        try {
          await uploadEmiratesFile(id, working[p.id].file)
          working[p.id] = { ...working[p.id], state: 'uploaded' }
          update(id, { ...working })
        } catch (failure) {
          working[p.id] = {
            ...working[p.id],
            state: 'failed',
            error: failure instanceof Error ? failure.message : t('Upload not confirmed'),
          }
          update(id, { ...working })
          throw failure
        }
      }
      setStage(t('Finishing verification'))
      onUpdated(await finishEmiratesUpload(id, record))
      delete queues.current[id]
      onClose()
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : t('Your documents could not be submitted.'),
      )
    } finally {
      inFlight.current = false
      setBusy(false)
      setStage('')
    }
  }
  return (
    <Modal
      title="Upload Emirates ID"
      open={Boolean(record)}
      onClose={close}
      dismissible={!busy}
      className="followup-dialog identity-dialog"
    >
      <div className="followup-scroll" ref={scroll}>
        <div className="followup-intro">
          <span className="followup-icon">
            <IdentificationCard size={25} />
          </span>
          <div>
            <h3>{t('One ID for each person.')}</h3>
            <p>
              {t(
                'Attach an Emirates ID for the applicant and every member below. We’ll confirm each upload as it completes.',
              )}
            </p>
          </div>
        </div>
        <div className="identity-examples" aria-hidden="true">
          {[idIllustration, alternateIdIllustration].map((src) => (
            <figure key={src}>
              <img src={src} alt="" width="1132" height="562" />
            </figure>
          ))}
        </div>
        {record?.unreadable && (
          <p role="alert">{t('The saved member details could not be read.')}</p>
        )}
        <div className="identity-person-grid">
          {people.map((p) => {
            const item = queue[p.id]
            return (
              <article
                className={`identity-person-slot ${item?.state ?? ''}`}
                key={p.id}
                id={`followup-id-${p.id}-${item?.file.lastModified ?? ''}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  if (e.dataTransfer.files.length === 1) add(p.id, e.dataTransfer.files[0])
                  else setError(t('Choose one ID file for this person.'))
                }}
              >
                <div className="identity-person-heading">
                  <span className="identity-person-icon">
                    {item?.state === 'uploaded' ? (
                      <CheckCircle className="identity-confirmed" size={24} weight="fill" />
                    ) : item?.state === 'uploading' ? (
                      <SpinnerGap className="integration-spinner" size={22} />
                    ) : (
                      <User size={22} />
                    )}
                  </span>
                  <div>
                    <small>
                      {t(p.role)}
                      {p.id === 'applicant' && record?.draft.coverageTarget === 'dependents_only'
                        ? ` · ${t('Sponsor')}`
                        : ''}
                    </small>
                    <h3>{p.name || t(p.role)}</h3>
                  </div>
                </div>
                <label
                  className={`identity-slot-upload ${busy || item?.state === 'uploaded' ? 'disabled' : ''}`}
                >
                  <UploadSimple size={21} />
                  <strong>{item ? item.file.name : t('Choose or drop an ID')}</strong>
                  <span>
                    {item ? fileSize(item.file.size) : t('PDF, JPG, PNG or WEBP · up to 10 MB')}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    disabled={busy || item?.state === 'uploaded'}
                    onChange={(e) => {
                      add(p.id, e.target.files?.[0])
                      e.target.value = ''
                    }}
                    aria-label={t('Choose Emirates ID') + ' ' + (p.name || t(p.role))}
                  />
                </label>
                {item && (
                  <>
                    <div className="identity-slot-actions">
                      <button
                        type="button"
                        className="text-link"
                        disabled={busy}
                        onClick={() => setPreview(item.file)}
                      >
                        {t('Preview')}
                      </button>
                      {item.state !== 'uploaded' && (
                        <button
                          className="icon-button"
                          type="button"
                          disabled={busy}
                          aria-label={t('Remove file') + ' ' + p.name}
                          onClick={() => {
                            const next = { ...queue }
                            delete next[p.id]
                            update(record!.id, next)
                            setPreview(null)
                          }}
                        >
                          <Trash size={17} />
                        </button>
                      )}
                    </div>
                    <div className={`identity-read-status ${item.state}`} role="status">
                      {item.state === 'uploaded' && <CheckCircle size={17} weight="fill" />}
                      <span>
                        {t(
                          item.state === 'uploaded'
                            ? 'Uploaded'
                            : item.state === 'uploading'
                              ? 'Uploading'
                              : item.state === 'failed'
                                ? 'Not confirmed'
                                : 'Ready to upload',
                        )}
                      </span>
                    </div>
                    {item.error && <p className="followup-error-copy">{item.error}</p>}
                  </>
                )}
              </article>
            )
          })}
        </div>
        {preview && (
          <div className="identity-preview">
            <FilePreview file={preview} />
          </div>
        )}
        <div className="identity-progress">
          <div>
            <span>
              {uploaded}/{people.length} {t('files uploaded')}
            </span>
            {busy && <span role="status">{stage}</span>}
          </div>
          <progress
            max={Math.max(1, people.length)}
            value={uploaded}
            aria-label={t('Files uploaded')}
          />
        </div>
        {!allAttached && (
          <p className="followup-note">{t('Add one file for every person to enable upload.')}</p>
        )}
        {error && (
          <div className="followup-error" role="alert">
            <WarningCircle size={18} />
            <p>{error}</p>
          </div>
        )}
        <p className="followup-note">
          {t(
            'Confirmed files are kept. If a connection drops, check any unconfirmed file before retrying to avoid uploading it twice.',
          )}
        </p>
      </div>
      <div className="followup-footer">
        <button type="button" className="button secondary" disabled={busy} onClick={close}>
          {t('Close')}
        </button>
        <button
          type="button"
          className="button primary"
          disabled={
            busy || !allAttached || record?.dataverseStatus !== FOLLOW_UP_STATUS.emiratesIdRequired
          }
          aria-busy={busy}
          onClick={() => void upload()}
        >
          {busy ? (
            <SpinnerGap size={19} className="integration-spinner" />
          ) : (
            <UploadSimple size={18} />
          )}
          {t(
            busy
              ? 'Uploading documents'
              : uploaded === people.length && people.length
                ? 'Finish verification'
                : 'Upload documents',
          )}
        </button>
      </div>
    </Modal>
  )
}
