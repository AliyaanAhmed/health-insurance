import type { BrokerQuote } from '../../../../state/BrokerProvider'
import { Button } from '../../../../components/ui/Button'
import { EmptyState } from '../../../../components/ui/Feedback'
import { useToast } from '../../../../components/ui/ToastProvider'
import { DownloadIcon, FileTextIcon, UploadIcon } from '../../../../components/icons'
import { formatDate } from '../../../../lib/formatters'
import { useBroker } from '../../../../state/BrokerProvider'

export function QuoteDocuments({
  quote,
  documents,
}: {
  quote: BrokerQuote
  documents: { name: string; type: string; by: string; at: BrokerQuote['updatedAt'] }[]
}) {
  const { updateQuote } = useBroker()
  const notify = useToast()
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded bg-primary px-4 font-medium text-white focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2">
          <UploadIcon className="h-4 w-4" aria-hidden />
          {' Upload document'}
          <input
            type="file"
            multiple
            className="sr-only"
            onChange={(document) => {
              updateQuote(quote.id, {
                attachments: [
                  ...quote.attachments,
                  ...Array.from(document.target.files ?? []).map((file) => ({
                    name: file.name,
                    size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
                    type: 'MAF',
                  })),
                ],
              })
              notify('Document uploaded')
            }}
          />
        </label>
        <Button
          variant="secondary"
          icon={DownloadIcon}
          onClick={() =>
            notify('Blank MAF form downloaded (preview downloads are disabled)', 'info')
          }
        >
          {'Blank MAF form'}
        </Button>
      </div>
      {documents.length === 0 ? (
        <EmptyState
          title="No documents yet"
          body="Quote PDFs appear here once the quote is priced. Upload MAFs and supporting documents here."
        />
      ) : (
        <div
          className="quote-detail-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Quote documents"
        >
          <table className="w-full">
            <thead>
              <tr>
                <th className="wf-th">{'Document'}</th>
                <th className="wf-th">{'Type'}</th>
                <th className="wf-th">{'Added by'}</th>
                <th className="wf-th">{'Date'}</th>
                <th className="wf-th">
                  <span className="sr-only">{'Actions'}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {documents.map((document) => (
                <tr key={document.name}>
                  <td className="wf-td">
                    <FileTextIcon className="me-2 inline h-4 w-4 text-muted" aria-hidden />
                    {document.name}
                  </td>
                  <td className="wf-td">{document.type}</td>
                  <td className="wf-td">{document.by}</td>
                  <td className="wf-td">{formatDate(document.at)}</td>
                  <td className="wf-td text-end">
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={DownloadIcon}
                      onClick={() =>
                        notify(`${document.name} (preview downloads are disabled)`, 'info')
                      }
                    >
                      {'Download'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
