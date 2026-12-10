import { useBroker } from '../../state/BrokerProvider'
import { useDemoView } from '../../hooks/useDemoView'
import { useToast } from '../../components/ui/ToastProvider'
import { BrokerPageHeading } from '../../components/layout/BrokerLayout'
import { ResultState } from '../../components/ui/ResultState'
import { EmptyState } from '../../components/ui/Feedback'
import { DownloadIcon, FileTextIcon } from '../../components/icons'
import { formatDate } from '../../lib/formatters'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/PageLayout'
export function DocumentsPage() {
  const { quotes } = useBroker()
  const { state, retry } = useDemoView()
  const a = useToast()
  const s = quotes
    .filter((l) => l.pricing && !l.archived)
    .flatMap((l) => [
      {
        name: `Quote ${l.id} v${l.version}.pdf`,
        type: 'Quote PDF',
        company: l.company,
        at: l.generatedAt ?? l.updatedAt,
      },
      ...l.attachments.map((c) => ({
        name: c.name,
        type: c.type ?? 'Attachment',
        company: l.company,
        at: l.updatedAt,
      })),
    ])
    .sort((l, c) => c.at.getTime() - l.at.getTime())
  const i = [
    'Census template (.xlsx)',
    'Medical application form (MAF)',
    'Network list · Nextcare',
    'Network list · NAS',
    'Network list · GlobeMed',
    'Terms & conditions',
  ]
  return (
    <>
      <BrokerPageHeading
        eyebrow="Files"
        title="Documents"
        subtitle="Templates and files across your quotes"
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="wf-card">
          <ResultState
            state={state}
            retry={retry}
            empty={
              <EmptyState title="No documents yet" body="Quote PDFs and uploads appear here." />
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    {['Document', 'Type', 'Client', 'Date', ''].map((l, c) => (
                      <th key={c} className="wf-th">
                        {l}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.map((l, c) => (
                    <tr key={`${l.name}${c}`}>
                      <td className="wf-td">
                        <FileTextIcon className="me-2 inline h-4 w-4 text-muted" aria-hidden />
                        {l.name}
                      </td>
                      <td className="wf-td">{l.type}</td>
                      <td className="wf-td">{l.company}</td>
                      <td className="wf-td">{formatDate(l.at)}</td>
                      <td className="wf-td text-end">
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={DownloadIcon}
                          onClick={() => a('Downloads are disabled in this preview', 'info')}
                        >
                          {'Download'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ResultState>
        </div>
        <Card title="Templates" bodyClass="p-0">
          <ul>
            {i.map((l) => (
              <li
                key={l}
                className="flex items-center justify-between border-b border-line px-6 py-3 last:border-0"
              >
                <span>{l}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={DownloadIcon}
                  aria-label={`Download ${l}`}
                  onClick={() => a('Downloads are disabled in this preview', 'info')}
                />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}
