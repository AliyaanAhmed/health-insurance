import { useDemoView } from '../../hooks/useDemoView'
import * as React from 'react'
import { BrokerPageHeading } from '../../components/layout/BrokerLayout'
import { ResultState } from '../../components/ui/ResultState'
import { Badge, EmptyState } from '../../components/ui/Feedback'
import { formatTpa, plans } from '../../data/planCatalog'
import { formatAed } from '../../lib/formatters'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Overlay'
import { CloudUploadIcon } from '../../components/icons'
import { useToast } from '../../components/ui/ToastProvider'
import { PlanDetails } from '../quotes/wizard/PlanStep'
import { CustomPlanComparison } from './components/CustomPlanComparison'
import { UploadCustomPlanDialog } from './components/UploadCustomPlanDialog'
import type { CustomPlan } from './model/customPlan'
export function PlansPage() {
  const { state, retry } = useDemoView()
  const notify = useToast()
  const [r, a] = React.useState<(typeof plans)[number] | null>(null)
  const [uploadOpen, setUploadOpen] = React.useState(false)
  const [uploaded, setUploaded] = React.useState<{ plan: CustomPlan; fileName: string } | null>(
    null,
  )

  function openUpload() {
    setUploadOpen(true)
  }

  return (
    <>
      <BrokerPageHeading
        eyebrow="Products"
        title="Plans library"
        subtitle="SME plans available to Direct Sales Two, by TPA"
        actions={
          <Button variant="primary" icon={CloudUploadIcon} onClick={openUpload}>
            Upload custom plan
          </Button>
        }
      />
      {uploaded && (
        <div className="mb-6">
          <CustomPlanComparison
            plan={uploaded.plan}
            fileName={uploaded.fileName}
            onReplace={openUpload}
            onRemove={() => {
              setUploaded(null)
              notify('Custom plan removed', 'info')
            }}
          />
        </div>
      )}
      <div className="wf-card">
        <ResultState
          state={state}
          retry={retry}
          empty={
            <EmptyState title="No plans available" body="Ask Orient to map plans to your agency." />
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  {['TPA', 'Plan', 'Tier', 'Network', 'Annual limit', 'Scope', 'Emirates', ''].map(
                    (s, i) => (
                      <th key={i} className="wf-th">
                        {s}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {plans.map((s) => (
                  <tr key={s.id}>
                    <td className="wf-td">{formatTpa(s.tpa)}</td>
                    <td className="wf-td font-medium">{s.name}</td>
                    <td className="wf-td">
                      <Badge>{s.tier}</Badge>
                    </td>
                    <td className="wf-td">{s.network}</td>
                    <td className="wf-td num">{formatAed(s.aal, { dp: 0 })}</td>
                    <td className="wf-td">{s.scope}</td>
                    <td className="wf-td text-caption">{s.emirates.join(', ')}</td>
                    <td className="wf-td text-end">
                      <Button size="sm" variant="ghost" onClick={() => a(s)}>
                        {'View benefits'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ResultState>
      </div>
      <UploadCustomPlanDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={(plan, fileName) => {
          setUploaded({ plan, fileName })
          setUploadOpen(false)
          notify(`Custom plan “${plan.name}” uploaded`)
        }}
      />
      <Dialog
        open={!!r}
        onClose={() => a(null)}
        title={r ? `${formatTpa(r.tpa)} · ${r.name}` : ''}
        size="lg"
      >
        <PlanDetails plan={r} />
      </Dialog>
    </>
  )
}
