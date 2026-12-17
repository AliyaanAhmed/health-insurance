import { useDemoView } from '../../hooks/useDemoView'
import * as React from 'react'
import { useSearchParams } from 'react-router-dom'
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
import { MyPlans } from './components/MyPlans'
import { PlanComparisonPage } from '../quotes/wizard/components/PlanComparison/PlanComparisonPage'
import { Checkbox } from '../../components/ui/Fields'
import aiStyles from '../quotes/wizard/components/CensusWorkspace/styles/census-workspace.css?inline'
import { UploadCustomPlanDialog } from './components/UploadCustomPlanDialog'
import type { UploadedPlan } from './model/customPlan'
export function PlansPage() {
  const { state, retry } = useDemoView()
  const notify = useToast()
  const [r, a] = React.useState<(typeof plans)[number] | null>(null)
  const [uploadOpen, setUploadOpen] = React.useState(false)
  const [uploads, setUploads] = React.useState<UploadedPlan[]>([])
  const [compareIds, setCompareIds] = React.useState<string[]>([])
  const [searchParams, setSearchParams] = useSearchParams()

  function openUpload() {
    setUploadOpen(true)
  }

  function toggleCompare(id: string) {
    if (compareIds.includes(id)) setCompareIds(compareIds.filter((item) => item !== id))
    else if (compareIds.length < 4) setCompareIds([...compareIds, id])
    else notify('You can compare up to 4 plans', 'info')
  }

  function showComparison(open: boolean) {
    const params = new URLSearchParams(searchParams)
    if (open) params.set('compare', '1')
    else params.delete('compare')
    setSearchParams(params, { replace: !open })
    window.scrollTo({ top: 0 })
  }

  if (searchParams.get('compare') === '1' && compareIds.length >= 2) {
    return (
      <>
        <style>{aiStyles}</style>
        <PlanComparisonPage planIds={compareIds} uploads={uploads.map(({ plan }) => plan)}
          onChangePlans={setCompareIds} onBack={() => showComparison(false)} />
      </>
    )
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
      {uploads.length > 0 && (
        <div className="mb-6">
          <MyPlans uploads={uploads} compareIds={compareIds} onToggle={toggleCompare}
            onRemove={(id) => {
              setUploads(uploads.filter(({ plan }) => plan.id !== id))
              setCompareIds(compareIds.filter((planId) => planId !== id))
            }} />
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
                  {['TPA', 'Plan', 'Tier', 'Network', 'Annual limit', 'Scope', 'Emirates', 'Compare', ''].map(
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
                    <td className="wf-td">
                      <Checkbox aria-label={`Compare ${s.name}`} checked={compareIds.includes(s.id)}
                        onChange={() => toggleCompare(s.id)} />
                    </td>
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
      {compareIds.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span aria-live="polite">{compareIds.length} of 4 plans selected</span>
          <Button size="sm" variant="secondary" onClick={() => setCompareIds([])}>Clear</Button>
          <Button size="sm" className="plan-compare-button" disabled={compareIds.length < 2} onClick={() => showComparison(true)}>
            Compare plans
          </Button>
        </div>
      )}
      <UploadCustomPlanDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={(imported, fileName) => {
          setUploads((current) => [...current, ...imported.map((plan) => ({ plan, fileName }))])
          setUploadOpen(false)
          notify(`${imported.length} ${imported.length === 1 ? 'plan' : 'plans'} uploaded`)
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
