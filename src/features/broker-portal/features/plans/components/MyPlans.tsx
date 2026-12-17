import { LayersIcon, TrashIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Checkbox } from '../../../components/ui/Fields'
import { PlanCard } from '../../quotes/wizard/components/PlanDeck/PlanCard'
import styles from '../../quotes/wizard/components/PlanDeck/styles/plans.css?inline'
import { planSpecs, type UploadedPlan } from '../model/customPlan'

export function MyPlans({ uploads, compareIds, onToggle, onRemove }: {
  uploads: UploadedPlan[]
  compareIds: readonly string[]
  onToggle: (id: string) => void
  onRemove: (id: string) => void
}) {
  if (!uploads.length) return null

  return (
    <section className="plan-step plan-surface plan-filters" aria-label="Uploaded plan">
      <style>{styles}</style>
      <div className="plan-deck-heading">
        <span className="plan-deck-icon"><LayersIcon aria-hidden /></span>
        <h2>Uploaded plan</h2>
        <span className="plan-badge">{uploads.length}</span>
      </div>
      <div className="plan-deck-grid">
        {uploads.map(({ plan, fileName }) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            description={fileName}
            specs={planSpecs(plan)}
            footer={
              <div className="plan-card-links">
                <Button size="sm" variant="ghost" icon={TrashIcon}
                  aria-label={`Remove ${plan.name}`} onClick={() => onRemove(plan.id)}>Remove</Button>
                <Checkbox label="Compare" aria-label={`Compare ${plan.name}`}
                  checked={compareIds.includes(plan.id)} onChange={() => onToggle(plan.id)} />
              </div>
            }
          />
        ))}
      </div>
    </section>
  )
}
