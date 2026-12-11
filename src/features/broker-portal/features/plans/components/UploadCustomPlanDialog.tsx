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

export function UploadCustomPlanDialog({
  open,
  onClose,
  onUploaded,
}: {
  open: boolean
  onClose: () => void
  onUploaded: (plans: CustomPlan[], fileName: string) => void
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
      title="Upload custom plans"
      footer={
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
      }
    >
      <div className="space-y-4">
        <p className="text-muted">
          Add your plans from a CSV. You can include one plan per row.
        </p>
        <Button size="sm" variant="secondary" icon={DownloadIcon} onClick={downloadTemplate}>
          Download CSV template
        </Button>
        <FileUpload
          accept=".csv"
          onFile={upload}
          error={error}
          hint="CSV only · up to 5 MB"
        />
        <p className="text-caption text-muted">Columns: {customPlanColumns.join(' · ')}</p>
      </div>
    </Dialog>
  )
}
