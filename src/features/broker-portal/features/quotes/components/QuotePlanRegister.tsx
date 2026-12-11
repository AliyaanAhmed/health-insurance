import { Card, Disclosure } from '../../../components/ui/PageLayout'
import { formatAed } from '../../../lib/formatters'
import type { QuotePlanAmount, QuotePlanSnapshot } from '../../../model/types'
import type { UploadedPlan } from '../../plans/model/customPlan'
import { planSpecs } from '../../plans/model/customPlan'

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
  uploads = [],
}: {
  snapshot: QuotePlanSnapshot
  uploads?: UploadedPlan[]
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
      {!!snapshot.generated.length && (
        <Disclosure title={`Generated plans (${snapshot.generated.length})`}>
          <PlanAmounts plans={snapshot.generated} />
        </Disclosure>
      )}
      {!!uploads.length && (
        <Disclosure title={`Uploaded plans (${uploads.length})`}>
          <div className="grid gap-3">
            {uploads.map(({ plan, fileName }) => (
              <Card key={plan.id} title={plan.name} subtitle={fileName}>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {planSpecs(plan).map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-caption text-muted">{label}</dt>
                      <dd className="font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
            ))}
          </div>
        </Disclosure>
      )}
    </div>
  )
}
