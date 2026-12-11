import { CheckIcon, ClockIcon } from '../../../../components/icons'
import { formatDate } from '../../../../lib/formatters'
import type { buildQuoteTimeline } from '../model/quoteJourney'

export function QuoteJourney({
  stages,
  status,
}: {
  stages: ReturnType<typeof buildQuoteTimeline>
  status: string
}) {
  const active =
    stages.find((stage) => stage.state === 'branch' || stage.state === 'current') ??
    [...stages].reverse().find((stage) => stage.state === 'done')
  const visibleStages = stages.filter((stage) => stage.id !== 'bound')
  const activeIndex =
    active?.id === 'bound'
      ? visibleStages.length - 1
      : visibleStages.findIndex(({ id }) => id === active?.id)

  return (
    <section className="wf-card quote-journey" aria-label="Quote journey">
      <ol className="quote-journey-stages">
        {visibleStages.map((stage, index) => (
          <li
            key={stage.id}
            data-state={index === activeIndex ? active?.state : stage.state}
            aria-current={index === activeIndex ? 'step' : undefined}
          >
            <span className="quote-journey-marker" aria-hidden>
              {stage.state === 'done' || (index === activeIndex && active?.state === 'done') ? (
                <CheckIcon />
              ) : (
                index + 1
              )}
            </span>
            <span>{stage.id === 'maf_completed' ? 'MAF done' : stage.label}</span>
          </li>
        ))}
      </ol>
      {active && (
        <div className="quote-journey-status">
          <div>
            <p className="font-semibold">
              Current stage: {active.state === 'branch' ? status : active.label}
            </p>
            <p className="text-caption text-muted">
              {[active.date && formatDate(active.date), active.actor, active.comment]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <span className="quote-journey-count text-caption font-semibold">
            <ClockIcon aria-hidden /> Step {activeIndex + 1} of {visibleStages.length}
          </span>
        </div>
      )}
    </section>
  )
}
