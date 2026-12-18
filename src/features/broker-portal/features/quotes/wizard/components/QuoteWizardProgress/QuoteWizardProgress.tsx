import { useId } from 'react'
import {
  BuildingComplexIcon,
  FileTextIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  UsersIcon,
} from '../../../../../components/icons'
import styles from './styles/progress.css?inline'

const stepIcons = [
  BuildingComplexIcon,
  UsersIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  FileTextIcon,
]
const stepSubtitles = ['Company Details', 'Members', 'TPA & Tiers', '& Pricing', 'Submit Quote']

export function QuoteWizardProgress({
  labels,
  current,
  completed,
  onJump,
  helper,
}: {
  labels: readonly string[]
  current: number
  completed: readonly number[]
  onJump: (step: number) => void
  helper: string
}) {
  const progressId = useId()
  const steps = ['Company', 'Census', 'Plans', 'Benefits', 'Review']
  const progress = (current / Math.max(steps.length - 1, 1)) * 100

  return (
    <nav
      className="quote-wizard-progress"
      aria-label="Quote creation progress"
      aria-describedby={progressId}
    >
      <style>{styles}</style>
      <div className="quote-progress-heading">
        <div>
          <p>Step {current + 1} of {steps.length}</p>
          <h2>{labels[current]}</h2>
        </div>
        <p className="quote-progress-helper">{helper}</p>
      </div>
      <div className="quote-progress-timeline">
        <div className="quote-step-track" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
        <ol>
          {steps.map((title, index) => {
            const Icon = stepIcons[index]
            const active = index === current
            const done = !active && (completed.includes(index) || index < current)
            const canVisit = done || active
            return (
              <li key={title} aria-current={active ? 'step' : undefined}>
                <button
                  type="button"
                  className={`quote-step-button${active ? ' is-current' : ''}${done ? ' is-done' : ''}`}
                  disabled={!canVisit}
                  aria-label={`${title}: ${labels[index]}${active ? ', current step' : done ? ', completed' : ''}`}
                  onClick={() => onJump(index)}
                >
                  <span className="quote-step-node">
                    {active && (
                      <svg className="quote-step-ring" viewBox="0 0 36 36" aria-hidden="true">
                        <circle cx="18" cy="18" r="15.5" />
                        <circle className="quote-step-ring-progress" cx="18" cy="18" r="15.5" />
                      </svg>
                    )}
                    <Icon className="quote-step-symbol" aria-hidden />
                  </span>
                  <span className="quote-step-title">{title}</span>
                  <span className="quote-step-subtitle">
                    {active ? 'In Progress' : stepSubtitles[index]}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <span id={progressId} className="sr-only">
        Step {current + 1} of {steps.length}
      </span>
    </nav>
  )
}
