import { useRef, useState } from 'react'
import {
  CloudUploadIcon,
  FileTextIcon,
  PaperclipIcon,
  TrashIcon,
} from '../../../../../components/icons'
import { Button } from '../../../../../components/ui/Button'
import { useToast } from '../../../../../components/ui/ToastProvider'
import type { QuoteAttachment, UpdateQuoteDraft } from '../../../../../model/types'

const documentTypes = [
  'Trade licence copy',
  'Previous insurer claims report (MHD)',
  'Current policy invoice',
  'Medical application forms (MAF)',
  'Other',
]
const maxFileSize = 10 * 1024 * 1024
const supportedExtension = /\.(pdf|jpe?g|png|xlsx)$/i

export function ReviewAttachments({
  attachments,
  update,
}: {
  attachments: QuoteAttachment[]
  update: UpdateQuoteDraft
}) {
  const input = useRef<HTMLInputElement>(null)
  const notify = useToast()
  const [documentType, setDocumentType] = useState(documentTypes[0])
  const [dragging, setDragging] = useState(false)

  function add(added: QuoteAttachment[]) {
    update((draft) => ({ ...draft, attachments: [...draft.attachments, ...added] }))
  }

  function receiveFiles(files: FileList) {
    const accepted: QuoteAttachment[] = []
    const rejected: string[] = []
    for (const file of files) {
      if (!supportedExtension.test(file.name)) rejected.push(`${file.name}: unsupported file type`)
      else if (file.size > maxFileSize) rejected.push(`${file.name}: exceeds 10 MB`)
      else
        accepted.push({
          name: file.name,
          size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
          type: documentType,
        })
    }
    if (accepted.length) add(accepted)
    if (rejected.length) notify(rejected.join(' · '), 'error')
  }

  return (
    <section
      className="wf-card review-attachments"
      id="review-attachments"
      tabIndex={-1}
      aria-label="Attachments"
    >
      <header className="review-section-heading">
        <div>
          <h2 className="review-heading-icon text-h3">
            <span className="review-icon">
              <PaperclipIcon aria-hidden />
            </span>
            Attachments
          </h2>
          <p>Supporting documents for underwriting.</p>
        </div>
        <span className="review-pill">{attachments.length} attached</span>
      </header>
      <div className="review-document-types" role="group" aria-label="Attachment type">
        {documentTypes.map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={type === documentType}
            onClick={() => setDocumentType(type)}
          >
            <PaperclipIcon aria-hidden /> {type}
          </button>
        ))}
      </div>
      <div
        className="review-dropzone"
        data-dragging={dragging}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          receiveFiles(event.dataTransfer.files)
        }}
      >
        <span className="review-icon">
          <CloudUploadIcon aria-hidden />
        </span>
        <div>
          <strong>
            Drag & drop files or{' '}
            <button type="button" onClick={() => input.current?.click()}>
              browse
            </button>
          </strong>
          <p>PDF, JPG, PNG or XLSX · up to 10 MB each</p>
        </div>
        <input
          ref={input}
          type="file"
          hidden
          multiple
          accept=".pdf,.jpg,.jpeg,.png,.xlsx"
          onChange={(event) => {
            if (event.target.files) receiveFiles(event.target.files)
            event.target.value = ''
          }}
        />
      </div>
      {attachments.length > 0 ? (
        <ul className="review-attachment-list">
          {attachments.map((file, index) => (
            <li key={`${file.name}-${index}`}>
              <span className="review-icon">
                <FileTextIcon aria-hidden />
              </span>
              <div>
                <strong>{file.name}</strong>
                <small>
                  {file.type ?? 'Document'} · {file.size}
                </small>
              </div>
              <Button
                size="sm"
                variant="ghost"
                icon={TrashIcon}
                aria-label={`Remove ${file.name}`}
                onClick={() => {
                  update((draft) => ({
                    ...draft,
                    attachments: draft.attachments.filter((_, item) => item !== index),
                  }))
                }}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="review-muted">No documents attached yet.</p>
      )}
    </section>
  )
}
