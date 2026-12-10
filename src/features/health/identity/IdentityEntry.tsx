import { useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Baby,
  IdentificationCard,
  Plus,
  ShieldCheck,
  SpinnerGap,
  Trash,
  UploadSimple,
  User,
  Users,
} from '@phosphor-icons/react'
import type { Draft, Relationship } from '../model/healthInquiry'
import { coverageOptions, relationshipLabels } from '../model/healthInquiry'
import { applyIdentity, identityPeople, parseIdentityText } from '../model/identity'
import { extractEmiratesFile, identityFileError } from '../services/powerPagesApi'
import { useLanguage } from '../../../i18n/languageContext'
import { FilePreview } from '../../../components/ui/FilePreview'
import { Modal } from '../../../components/ui/Modal'
import manualIllustration from '../../../assets/Manual form entry with teal pen-2.png'
import identityIllustration from '../../../assets/Overlapping Emirates ID Cards-1.png'

type ReadState = { state: 'reading' | 'ready' | 'failed'; message?: string; file: File }
export function IdentityEntry({
  draft,
  setDraft,
  onContinue,
  onHome,
}: {
  draft: Draft
  setDraft: Dispatch<SetStateAction<Draft>>
  onContinue: () => void
  onHome: () => void
}) {
  const { t } = useLanguage()
  const [view, setView] = useState<'choose' | 'upload'>('choose')
  const [reads, setReads] = useState<Record<string, ReadState>>({})
  const [busy, setBusy] = useState(false)
  const guard = useRef(false)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<File | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [dragging, setDragging] = useState<string | null>(null)
  const people = identityPeople(draft)
  const attached = people.filter((p) => draft.identityFiles?.[p.id])
  const add = (relationship: Relationship) => {
    if (
      busy ||
      draft.coverageTarget === 'self' ||
      (draft.applicant.maritalStatus === 'Single' &&
        (relationship === 'spouse' || relationship === 'child')) ||
      (relationship === 'spouse' && draft.members.some((m) => m.relationship === 'spouse'))
    )
      return
    const id = crypto.randomUUID()
    setDraft((d) => ({
      ...d,
      members: [
        ...d.members,
        { id, relationship, fullName: '', dateOfBirth: '', gender: '', saved: false },
      ],
    }))
    setAddOpen(false)
    requestAnimationFrame(() =>
      document.getElementById(`identity-${id}`)?.scrollIntoView({
        block: 'nearest',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      }),
    )
  }
  const removePerson = (id: string) => {
    setPreview(null)
    setDraft((d) => {
      const identityFiles = { ...d.identityFiles }
      delete identityFiles[id]
      return { ...d, identityFiles, members: d.members.filter((m) => m.id !== id) }
    })
    setReads((r) => {
      const next = { ...r }
      delete next[id]
      return next
    })
  }
  const chooseFile = (id: string, file?: File) => {
    if (!file || busy) return
    const problem = identityFileError(file)
    if (problem) {
      setError(t(problem))
      return
    }
    if (
      Object.entries(draft.identityFiles ?? {}).some(
        ([key, value]) =>
          key !== id &&
          value.name === file.name &&
          value.size === file.size &&
          value.lastModified === file.lastModified,
      )
    ) {
      setError(t('This file has already been assigned to another person.'))
      return
    }
    setError('')
    setDraft((d) => ({ ...d, identityFiles: { ...d.identityFiles, [id]: file } }))
    setReads((r) => {
      const next = { ...r }
      delete next[id]
      return next
    })
    requestAnimationFrame(() =>
      document.getElementById(`identity-${id}`)?.scrollIntoView({
        block: 'nearest',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      }),
    )
  }
  const extract = async () => {
    if (guard.current) return
    guard.current = true
    setBusy(true)
    setError('')
    let failed = false
    for (const p of attached) {
      const file = draft.identityFiles![p.id]
      if (reads[p.id]?.state === 'ready' && reads[p.id].file === file) continue
      setReads((r) => ({ ...r, [p.id]: { state: 'reading', file } }))
      try {
        const parsed = parseIdentityText(await extractEmiratesFile(file))
        if (!mounted.current) return
        setDraft((d) => applyIdentity(d, p.id, parsed))
        setReads((r) => ({ ...r, [p.id]: { state: 'ready', file } }))
      } catch (failure) {
        if (!mounted.current) return
        failed = true
        setReads((r) => ({
          ...r,
          [p.id]: {
            state: 'failed',
            file,
            message: failure instanceof Error ? failure.message : t('This ID could not be read.'),
          },
        }))
      }
    }
    if (!mounted.current) return
    guard.current = false
    setBusy(false)
    if (!failed) onContinue()
    else
      setError(
        t(
          'Some IDs could not be read. Replace them and retry, or continue and enter the missing details.',
        ),
      )
  }
  const manual = () => {
    setDraft((d) => ({ ...d, entryMethod: 'manual', identityFiles: {} }))
    onContinue()
  }
  return (
    <main
      className={`identity-entry ${view === 'choose' ? 'is-method-choice' : ''}`}
      id="main-content"
    >
      <div className="identity-entry-heading">
        <p className="eyebrow">
          {t(coverageOptions.find((o) => o.value === draft.coverageTarget)!.label)}
        </p>
        <h1 id="step-heading" tabIndex={-1}>
          {t(
            view === 'choose'
              ? 'How would you like to get started?'
              : 'A simpler start with Emirates ID.',
          )}
        </h1>
        <p>
          {t(
            view === 'choose'
              ? 'Choose how to add your details. We’ll guide you through the rest.'
              : 'Add an ID for each person you have ready. You can fill missing details and add more people later.',
          )}
        </p>
      </div>
      {view === 'choose' ? (
        <div className="entry-methods">
          <button type="button" className="entry-method" onClick={manual}>
            <span className="entry-method-art" aria-hidden="true">
              <img src={manualIllustration} alt="" width="1312" height="1199" />
            </span>
            <h2>{t('Enter details manually')}</h2>
            <p>{t('Fill in the guided form, one simple step at a time.')}</p>
            <span className="entry-method-action">
              {t('Start filling')}
              <ArrowRight size={19} />
            </span>
          </button>
          <button
            type="button"
            className="entry-method"
            onClick={() => {
              setDraft((d) => ({ ...d, entryMethod: 'emirates-id' }))
              setView('upload')
            }}
          >
            <span className="entry-method-art" aria-hidden="true">
              <img src={identityIllustration} alt="" width="1536" height="1024" />
            </span>
            <h2>{t('Use Emirates ID')}</h2>
            <p>
              {t(
                'Upload your IDs to prefill personal details. Review everything before submitting.',
              )}
            </p>
            <span className="entry-method-action">
              {t('Add Emirates IDs')}
              <ArrowRight size={19} />
            </span>
          </button>
        </div>
      ) : (
        <>
          <div className="identity-entry-layout">
            <section className="identity-people-panel" aria-label={t('Emirates ID documents')}>
              <div className="identity-panel-title">
                <h2>{t('Who are you adding?')}</h2>
                <span>
                  {attached.length} / {people.length} {t('IDs attached')}
                </span>
              </div>
              <div className="identity-person-grid">
                {people.map((p, index) => {
                  const file = draft.identityFiles?.[p.id]
                  const result = reads[p.id]
                  return (
                    <article
                      id={`identity-${p.id}`}
                      className={`identity-person-slot ${result?.state ?? ''} ${dragging === p.id ? 'dragging' : ''}`}
                      key={p.id}
                      onDragOver={(e) => {
                        e.preventDefault()
                        if (!busy) setDragging(p.id)
                      }}
                      onDragLeave={() => setDragging(null)}
                      onDrop={(e) => {
                        e.preventDefault()
                        setDragging(null)
                        if (e.dataTransfer.files.length !== 1)
                          setError(t('Choose one ID file for this person.'))
                        else chooseFile(p.id, e.dataTransfer.files[0])
                      }}
                    >
                      <div className="identity-person-heading">
                        <span className="identity-person-icon">
                          <User size={21} />
                        </span>
                        <div>
                          <small>
                            {t(p.role)}
                            {p.id === 'applicant' && draft.coverageTarget === 'dependents_only'
                              ? ` · ${t('Sponsor')}`
                              : ''}
                          </small>
                          <h3>{p.name || `${t(p.role)}${index ? ` ${index}` : ''}`}</h3>
                        </div>
                        {p.id !== 'applicant' && (
                          <button
                            className="icon-button"
                            type="button"
                            disabled={busy}
                            aria-label={t('Remove') + ' ' + t(p.role)}
                            onClick={() => removePerson(p.id)}
                          >
                            <Trash size={17} />
                          </button>
                        )}
                      </div>
                      <label className={`identity-slot-upload ${busy ? 'disabled' : ''}`}>
                        <UploadSimple size={23} />
                        <strong>{file ? file.name : t('Choose or drop an ID')}</strong>
                        <span>
                          {file
                            ? t('Choose a different file')
                            : t('PDF, JPG, PNG or WEBP · up to 10 MB')}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp"
                          disabled={busy}
                          onChange={(e) => {
                            chooseFile(p.id, e.target.files?.[0])
                            e.target.value = ''
                          }}
                          aria-label={t('Choose Emirates ID') + ' ' + (p.name || t(p.role))}
                        />
                      </label>
                      {file && (
                        <div className="identity-slot-actions">
                          <button
                            type="button"
                            disabled={busy}
                            className="text-link"
                            onClick={() => setPreview(preview === file ? null : file)}
                          >
                            {t('Preview')}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="text-link"
                            onClick={() => {
                              setPreview(null)
                              setDraft((d) => {
                                const files = { ...d.identityFiles }
                                delete files[p.id]
                                return { ...d, identityFiles: files }
                              })
                              setReads((r) => {
                                const next = { ...r }
                                delete next[p.id]
                                return next
                              })
                            }}
                          >
                            {t('Remove file')}
                          </button>
                        </div>
                      )}
                      {result && (
                        <div className={`identity-read-status ${result.state}`} role="status">
                          {result.state === 'reading' ? (
                            <SpinnerGap size={17} className="integration-spinner" />
                          ) : result.state === 'ready' ? (
                            <CheckCircle size={18} weight="fill" />
                          ) : (
                            <IdentificationCard size={18} />
                          )}
                          <span>
                            {result.state === 'reading'
                              ? t('Reading this ID…')
                              : result.state === 'ready'
                                ? t('Ready to review in your form')
                                : result.message}
                          </span>
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
              {draft.coverageTarget !== 'self' && (
                <div className="identity-add-person">
                  <button
                    className="button secondary"
                    type="button"
                    disabled={busy}
                    aria-haspopup="dialog"
                    onClick={() => setAddOpen(true)}
                  >
                    <Plus size={17} />
                    {t('Add member')}
                  </button>
                </div>
              )}
              {preview && (
                <div className="identity-preview">
                  <FilePreview file={preview} />
                </div>
              )}
            </section>
            <aside className="identity-entry-aside">
              <ShieldCheck size={28} />
              <h2>{t('You stay in control')}</h2>
              <p>
                {t(
                  'We’ll review your Emirates ID to autofill your form. You can check the details before submitting.',
                )}
              </p>
              <p>
                {t(
                  'Missing an ID? Leave that person’s upload empty and enter their details manually.',
                )}
              </p>
              <small>{t('Files upload with your request after you submit.')}</small>
              <div className="identity-skip">
                <span>{t('Prefer to enter the details yourself?')}</span>
                <button type="button" className="text-link" disabled={busy} onClick={onContinue}>
                  {t('Continue without reading IDs')}
                  <ArrowRight size={15} className="directional" />
                </button>
              </div>
            </aside>
          </div>
          {error && (
            <p className="followup-error" role="alert">
              {error}
            </p>
          )}
          <div className="identity-entry-footer">
            <button
              type="button"
              className="button secondary"
              disabled={busy}
              onClick={() => setView('choose')}
            >
              <ArrowLeft size={18} />
              {t('Back')}
            </button>
            <div>
              <button
                type="button"
                className="button primary"
                disabled={busy || !attached.length}
                onClick={() => void extract()}
              >
                {busy ? (
                  <SpinnerGap className="integration-spinner" size={19} />
                ) : (
                  <IdentificationCard size={19} />
                )}
                {t(busy ? 'Reading your IDs' : 'Read IDs and continue')}
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </>
      )}
      {view === 'choose' && (
        <button type="button" className="text-link identity-home" onClick={onHome}>
          <ArrowLeft size={16} />
          {t('Back')}
        </button>
      )}
      <Modal
        title="Who would you like to add?"
        open={addOpen}
        onClose={() => setAddOpen(false)}
        className="identity-relationship-dialog"
      >
        <p className="modal-description">{t('Choose their relationship to you.')}</p>
        <div className="identity-relationship-list">
          {(['spouse', 'child', 'parent'] as Relationship[])
            .filter((r) => draft.applicant.maritalStatus !== 'Single' || r === 'parent')
            .map((r) => {
              const disabled =
                r === 'spouse' && draft.members.some((m) => m.relationship === 'spouse')
              const Icon = r === 'child' ? Baby : r === 'parent' ? Users : User
              return (
                <button key={r} type="button" disabled={disabled || busy} onClick={() => add(r)}>
                  <span className="identity-person-icon">
                    <Icon size={23} />
                  </span>
                  <span>
                    <strong>{t(relationshipLabels[r])}</strong>
                    {disabled && <small>{t('One spouse can be added to this inquiry.')}</small>}
                  </span>
                  <Plus size={19} />
                </button>
              )
            })}
        </div>
      </Modal>
    </main>
  )
}
