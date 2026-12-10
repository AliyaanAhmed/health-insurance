import { useEffect, useState } from 'react'
import { SparklesIcon, TrashIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Checkbox } from '../../../components/ui/Fields'
import { PlanCard } from '../../quotes/wizard/components/PlanDeck/PlanCard'
import styles from '../../quotes/wizard/components/PlanDeck/styles/plans.css?inline'
import { planSpecs, recommendPlans, type CustomPlan, type LibraryPlan } from '../model/customPlan'
import comparisonStyles from './CustomPlanComparison/styles/custom-plan-comparison.css?inline'

export function CustomPlanComparison({
  plan,
  fileName,
  onReplace,
  onRemove,
}: {
  plan: CustomPlan
  fileName: string
  onReplace: () => void
  onRemove: () => void
}) {
  const [compareIds, setCompareIds] = useState<string[]>([])
  useEffect(() => setCompareIds([]), [plan.id])
  const recommendations = recommendPlans(plan)
  const candidates = [
    { plan: plan as LibraryPlan, source: `Custom upload · ${fileName}` },
    ...recommendations.map(({ plan: recommended, reasons }) => ({
      plan: recommended,
      source: reasons.join(' · '),
    })),
  ]
  const comparePlans = candidates.filter(({ plan: candidate }) => compareIds.includes(candidate.id))

  function toggleCompare(planId: string) {
    setCompareIds((current) => {
      if (current.includes(planId)) return current.filter((id) => id !== planId)
      if (current.length >= 4) return current
      return [...current, planId]
    })
  }

  const comparisonRows = planSpecs(candidates[0].plan)
  return (
    <section className="plan-step custom-plan-comparison" aria-label="Custom plan comparison">
      <style>{styles}</style>
      <style>{comparisonStyles}</style>
      <header className="plan-deck-toolbar plan-surface">
        <div className="plan-deck-heading">
          <span className="plan-deck-icon">
            <SparklesIcon aria-hidden />
          </span>
          <div>
            <strong>Your custom plan vs recommended plans</strong>
            <small>
              {fileName} · {plan.line} · compared with the plans library
            </small>
          </div>
        </div>
        <div className="plan-deck-controls">
          <Button size="sm" variant="primary" onClick={onReplace}>
            Replace file
          </Button>
          <Button size="sm" variant="ghost" icon={TrashIcon} onClick={onRemove}>
            Remove
          </Button>
        </div>
      </header>

      <div className="plan-deck-grid">
        <PlanCard
          plan={plan}
          badges={<span className="plan-badge">Your plan</span>}
          description={`Uploaded ${plan.line.toLowerCase()} plan`}
          specs={planSpecs(plan)}
          footer={
            <div className="plan-card-links custom-plan-card-footer">
              <span className="plan-muted">Custom upload · {fileName}</span>
              <Checkbox
                label="Compare"
                checked={compareIds.includes(plan.id)}
                disabled={!compareIds.includes(plan.id) && compareIds.length >= 4}
                onChange={() => toggleCompare(plan.id)}
              />
            </div>
          }
        />
        {recommendations.map(({ plan: recommended, reasons }, index) => (
          <PlanCard
            key={recommended.id}
            plan={recommended}
            badges={
              index === 0 ? (
                <span className="plan-badge">
                  <SparklesIcon aria-hidden /> Recommended
                </span>
              ) : undefined
            }
            description={reasons.join(' · ')}
            specs={planSpecs(recommended)}
            footer={
              <div className="plan-card-links custom-plan-card-footer">
                <span className="plan-muted">
                  {index === 0 ? 'Top recommended match' : 'Similar library option'}
                </span>
                <Checkbox
                  label="Compare"
                  checked={compareIds.includes(recommended.id)}
                  disabled={!compareIds.includes(recommended.id) && compareIds.length >= 4}
                  onChange={() => toggleCompare(recommended.id)}
                />
              </div>
            }
          />
        ))}
      </div>

      <section className="plan-surface custom-plan-compare" aria-label="Compare selected plans">
        <div className="custom-plan-compare-heading">
          <div>
            <strong>Compare plans</strong>
            <small>Select up to four plans, including your custom upload.</small>
          </div>
          <span className="plan-badge">{comparePlans.length} / 4 selected</span>
        </div>
        {comparePlans.length >= 2 ? (
          <div
            className="custom-plan-compare-scroll"
            tabIndex={0}
            role="region"
            aria-label="Selected plan comparison"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Plan detail</th>
                  {comparePlans.map(({ plan: candidate }) => (
                    <th scope="col" key={candidate.id}>
                      {candidate.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map(([label]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {comparePlans.map(({ plan: candidate }) => {
                      const value = planSpecs(candidate).find(
                        ([specLabel]) => specLabel === label,
                      )?.[1]
                      return <td key={candidate.id}>{value ?? '—'}</td>
                    })}
                  </tr>
                ))}
                <tr>
                  <th scope="row">Recommendation</th>
                  {comparePlans.map(({ plan: candidate, source }) => (
                    <td key={candidate.id}>
                      {candidate.id === plan.id ? 'Your uploaded plan' : source}
                      {candidate.id === recommendations[0]?.plan.id && ' · Best match'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <p className="plan-muted">
            Choose at least two plans to compare their benefits side by side.
          </p>
        )}
      </section>

      {recommendations.length === 0 && (
        <section className="plan-surface plan-empty">
          <h3>No comparable plans yet</h3>
          <p>
            There are no other {plan.line.toLowerCase()} plans in the library to compare with this
            upload.
          </p>
        </section>
      )}
    </section>
  )
}
