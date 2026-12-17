import { Card, Disclosure } from '../../../components/ui/PageLayout'
import { formatAed } from '../../../lib/formatters'
import type { QuotePlanAmount, QuotePlanSnapshot } from '../../../model/types'

function PlanAmounts({
  plans,
  finalized = false,
}: {
  plans: QuotePlanAmount[]
  finalized?: boolean
}) {
  return (
    <div
      className="overflow-x-auto"
      tabIndex={0}
      role="region"
      aria-label={finalized ? 'Finalized plan amounts' : 'Generated plan estimates'}
    >
      <table className="w-full">
        <thead>
          <tr>
            <th scope="col" className="wf-th">
              Category
            </th>
            <th scope="col" className="wf-th">
              Plan
            </th>
            <th scope="col" className="wf-th">
              Coverage
            </th>
            <th scope="col" className="wf-th text-end">
              {finalized ? 'Annual amount' : 'Annual estimate'}
            </th>
          </tr>
        </thead>
        <tbody>
          {plans.map((plan) => (
            <tr key={JSON.stringify([plan.category, plan.id])}>
              <td className="wf-td">{plan.category ?? 'Group'}</td>
              <td className="wf-td">
                <span className="font-semibold">{plan.name}</span>
                <span className="block text-caption text-muted">
                  {[plan.line, plan.provider].filter(Boolean).join(' · ')}
                </span>
              </td>
              <td className="wf-td">{plan.coverage ?? '—'}</td>
              <td className="wf-td num">
                {plan.annual === null
                  ? plan.line === 'Group life'
                    ? 'Priced by underwriting'
                    : 'Awaiting pricing'
                  : formatAed(plan.annual)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function QuotePlanRegister({
  snapshot,
  showGenerated = true,
}: {
  snapshot: QuotePlanSnapshot
  showGenerated?: boolean
}) {
  return (
    <div className="grid min-w-0 gap-3">
      <Card title="Finalized plans" bodyClass={snapshot.finalized.length ? 'p-0' : 'p-4'}>
        {snapshot.finalized.length ? (
          <PlanAmounts plans={snapshot.finalized} finalized />
        ) : (
          <p className="text-caption text-muted">No plans have been selected for this quote.</p>
        )}
      </Card>
      {showGenerated && !!snapshot.generated.length && (
        <Disclosure title={`Generated plans (${snapshot.generated.length})`}>
          <PlanAmounts plans={snapshot.generated} />
        </Disclosure>
      )}
    </div>
  )
}
