import { useState } from 'react'
import { DownloadIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Dialog } from '../../../components/ui/Overlay'
import { FileUpload } from '../../../components/ui/PageLayout'
import { useToast } from '../../../components/ui/ToastProvider'
import { downloadText } from '../../../lib/downloads'
import {
  customPlanColumns,
  customPlanTemplateCsv,
  customPlanTemplateFileName,
  parseCustomPlanCsv,
  type CustomPlan,
} from '../model/customPlan'
import styles from './UploadCustomPlanDialog/styles/upload-custom-plan.css?inline'

export function UploadCustomPlanDialog({
  open,
  onClose,
  onUploaded,
}: {
  open: boolean
  onClose: () => void
  onUploaded: (plan: CustomPlan, fileName: string) => void
}) {
  const notify = useToast()
  const [error, setError] = useState('')

  function close() {
    setError('')
    onClose()
  }

  function downloadTemplate() {
    downloadText(customPlanTemplateFileName, `\uFEFF${customPlanTemplateCsv}`)
    notify('Custom plan template downloaded (CSV)', 'info')
  }

  async function upload(file: File | null, fileError?: string) {
    if (fileError || !file) {
      setError(fileError ?? '')
      return
    }
    try {
      const plan = parseCustomPlanCsv(await file.text())
      setError('')
      onUploaded(plan, file.name)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not read the custom plan.')
    }
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Compare a custom plan"
      footer={
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
      }
    >
      <div className="space-y-4 custom-plan-upload-dialog">
        <style>{styles}</style>
        <p className="text-muted">
          Upload one plan as a CSV. We will compare it with the closest plans in the library using
          the same plan cards.
        </p>
        <Button size="sm" variant="secondary" icon={DownloadIcon} onClick={downloadTemplate}>
          Download CSV template
        </Button>
        <FileUpload
          accept=".csv"
          onFile={upload}
          error={error}
          hint="CSV only · one custom plan per file"
        />
        <p className="text-caption text-muted">Columns: {customPlanColumns.join(' · ')}</p>
      </div>
    </Dialog>
  )
}
