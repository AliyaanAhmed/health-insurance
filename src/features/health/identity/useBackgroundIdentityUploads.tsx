import { useEffect, useRef, useState } from 'react'
import { CheckCircle, SpinnerGap, WarningCircle } from '@phosphor-icons/react'
import type { Draft } from '../model/healthInquiry'
import { identityPeople } from '../model/identity'
import { uploadEmiratesFile } from '../services/powerPagesApi'
import { useLanguage } from '../../../i18n/languageContext'

type Job = {
  id: string
  name: string
  files: {
    name: string
    file: File
    state: 'waiting' | 'uploading' | 'done' | 'failed'
    error?: string
  }[]
  busy: boolean
}
/** Page-lifetime queue: request creation and summary rendering never wait for it. */
export function useBackgroundIdentityUploads() {
  const { t } = useLanguage()
  const jobs = useRef<Job[]>([])
  const [, render] = useState(0)
  const refresh = () => render((n) => n + 1)
  const run = async (job: Job) => {
    if (job.busy) return
    job.busy = true
    refresh()
    for (const item of job.files) {
      if (item.state === 'done') continue
      item.state = 'uploading'
      item.error = ''
      refresh()
      try {
        await uploadEmiratesFile(job.id, item.file)
        item.state = 'done'
      } catch (error) {
        item.state = 'failed'
        item.error = error instanceof Error ? error.message : t('Upload not confirmed')
        break
      }
      refresh()
    }
    job.busy = false
    refresh()
  }
  const start = (id: string, draft: Draft) => {
    if (jobs.current.some((job) => job.id === id)) return
    const files = identityPeople(draft).flatMap((p) => {
      const file = draft.identityFiles?.[p.id]
      return file ? [{ name: p.name || p.role, file, state: 'waiting' as const }] : []
    })
    if (!files.length) return
    const job: Job = { id, name: draft.applicant.fullName, files, busy: false }
    jobs.current.push(job)
    void run(job)
  }
  const pending = jobs.current.some((job) => job.busy)
  useEffect(() => {
    if (!pending) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [pending])
  const panel = jobs.current.length ? (
    <div className="background-id-jobs" aria-label={t('Document uploads')}>
      {jobs.current.map((job) => (
        <details className="background-id-job" key={job.id}>
          <summary>
            {job.busy ? (
              <SpinnerGap className="integration-spinner" size={18} />
            ) : job.files.every((f) => f.state === 'done') ? (
              <CheckCircle size={19} weight="fill" />
            ) : (
              <WarningCircle size={19} />
            )}
            <span>
              {t(
                job.busy
                  ? 'Your request is saved. IDs are uploading.'
                  : job.files.every((f) => f.state === 'done')
                    ? 'Your ID documents are uploaded.'
                    : 'Your request is saved. Some uploads need attention.',
              )}
            </span>
            <small>
              {job.files.filter((f) => f.state === 'done').length}/{job.files.length}
            </small>
          </summary>
          <p>
            {job.name} ·{' '}
            {t('Keep this tab open while documents upload. You can continue using the app.')}
          </p>
          {job.files.map((item, index) => (
            <div className={`background-id-file ${item.state}`} key={index}>
              {item.state === 'done' ? (
                <CheckCircle size={18} weight="fill" />
              ) : item.state === 'uploading' ? (
                <SpinnerGap size={18} className="integration-spinner" />
              ) : (
                <span />
              )}
              <span>
                <strong>{item.name}</strong>
                <small>{item.file.name}</small>
                {item.error && <small role="alert">{item.error}</small>}
              </span>
              <small>
                {t(
                  item.state === 'done'
                    ? 'Uploaded'
                    : item.state === 'uploading'
                      ? 'Uploading'
                      : item.state === 'failed'
                        ? 'Not confirmed'
                        : 'Waiting',
                )}
              </small>
            </div>
          ))}
          {!job.busy && job.files.some((f) => f.state !== 'done') && (
            <button type="button" className="text-link" onClick={() => void run(job)}>
              {t('Check unconfirmed files before retrying. Retry uploads')}
            </button>
          )}
        </details>
      ))}
    </div>
  ) : null
  return { start, panel }
}
