import {
  CheckIcon,
  CircleExclamationPointIcon,
  InfoIcon,
  SparklesIcon,
  TriangleExclamationPointIcon,
} from '../../../../../components/icons'
import { Button } from '../../../../../components/ui/Button'
import type { QuoteDraft } from '../../../../../model/types'
import { checkSubmission } from '../../../model/aiSuggestions'
import type { QuotePricing } from '../../../model/memberPricing'

export function focusReviewField(id: string) {
  const field = document.getElementById(id)
  field?.focus({ preventScroll: true })
  field?.scrollIntoView({ block: 'center' })
}

export function ReviewChecks({
  draft,
  pricing,
  goTo,
}: {
  draft: QuoteDraft
  pricing: QuotePricing | null
  goTo: (step: number) => void
}) {
  const checks = checkSubmission(draft, pricing)
  const blockers = checks.filter((check) => check.level === 'blocking').length

  function goToCheck(check: (typeof checks)[number]) {
    if (check.step !== 4) goTo(check.step)
    else if (check.level === 'blocking') focusReviewField('review-declaration')
    else if (check.level === 'warning') focusReviewField('review-attachments')
    else focusReviewField('review-notes')
  }

  return (
    <section className="census-ai-summary review-checks" aria-label="Pre-submission check">
      <div className="review-section-heading">
        <div>
          <span className="review-pill">
            <SparklesIcon aria-hidden /> Submission readiness
          </span>
          <h2>Pre-submission check</h2>
        </div>
        <span className="review-pill" data-level={blockers ? 'blocking' : 'ready'}>
          {blockers ? `${blockers} must fix` : 'Ready to submit'}
        </span>
      </div>
      <ul className="review-check-list">
        {draft.declaration && (
          <li data-level="ready">
            <CheckIcon aria-hidden />
            <span>Declaration confirmed</span>
          </li>
        )}
        {checks.map((check) => {
          const Icon =
            check.level === 'blocking'
              ? CircleExclamationPointIcon
              : check.level === 'warning'
                ? TriangleExclamationPointIcon
                : InfoIcon
          return (
            <li key={check.text} data-level={check.level}>
              <Icon aria-hidden />
              <div>
                <strong>{check.text}</strong>
                <small>
                  {check.level === 'blocking'
                    ? 'Must fix'
                    : check.level === 'warning'
                      ? 'You can still submit'
                      : 'For information'}
                </small>
              </div>
              <Button size="sm" variant="link" onClick={() => goToCheck(check)}>
                {check.step === 1 ? 'View census' : 'Go to fix'}
              </Button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
