import { useMemo } from 'react'
import { AiResult } from '../../../components/ai/AiFeedback'
import { buildQuotePlans } from '../../../model/quotePlans'
import { QuotePlanRegister } from '../components/QuotePlanRegister'
import { FilePenLineIcon, ShieldCheckIcon } from '../../../components/icons'
import { Checkbox, TextArea } from '../../../components/ui/Fields'
import type { QuoteStepProps } from '../../../model/types'
import { draftQuoteSummary } from '../model/aiSuggestions'
import type { QuotePricing } from '../model/memberPricing'
import { ReviewApplication } from './components/ReviewWorkspace/ReviewApplication'
import { ReviewAttachments } from './components/ReviewWorkspace/ReviewAttachments'
import styles from './components/ReviewWorkspace/styles/review.css?inline'

export function ReviewStep({
  draft,
  update,
  showErrors,
  pricing,
  goTo,
}: QuoteStepProps & {
  pricing: QuotePricing | null
  goTo: (step: number) => void
}) {
  const declarationError = !!showErrors && !draft.declaration
  const planSnapshot = useMemo(() => buildQuotePlans(draft, pricing), [draft, pricing])

  return (
    <div className="review-workspace text-body text-ink">
      <style>{styles}</style>
      <AiResult
        area="review"
        title="Quote summary"
        actions={<span className="review-pill review-ai-context">Underwriting brief</span>}
        deps={[draft, pricing]}
        generate={() => draftQuoteSummary(draft, pricing)}
        emptyText="Complete the census and select a medical plan for each category to generate the pricing summary."
        copyText={(items) => items.join('\n')}
        render={(items) => (
          <ul className="review-summary-list">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      />
      <QuotePlanRegister snapshot={planSnapshot} uploads={draft.uploadedPlans} />
      <ReviewApplication draft={draft} pricing={pricing} goTo={goTo} />
      <ReviewAttachments attachments={draft.attachments} update={update} />
      <section className="wf-card review-notes" aria-label="Notes and declaration">
        <h2 className="review-heading-icon text-h3">
          <span className="review-icon">
            <FilePenLineIcon aria-hidden />
          </span>
          Notes and declaration
        </h2>
        <TextArea
          id="review-notes"
          label="Notes to underwriter"
          value={draft.notes}
          onChange={(event) => update({ notes: event.target.value })}
          placeholder="Add renewal history, claims experience, or timing the underwriter should know about."
        />
        <p className="review-muted">Visible to Orient underwriting only.</p>
        <div className="review-declaration" data-error={declarationError}>
          <p className="review-heading-icon review-declaration-title">
            <ShieldCheckIcon aria-hidden /> Declaration
          </p>
          <Checkbox
            id="review-declaration"
            checked={draft.declaration}
            onChange={(checked) => update({ declaration: checked })}
            label="I confirm the information and census are complete and accurate to the best of my knowledge, and the client has consented to share member data for quoting."
            aria-invalid={declarationError}
            aria-describedby={declarationError ? 'review-declaration-error' : undefined}
          />
          {declarationError && (
            <p id="review-declaration-error" role="alert">
              Confirm the declaration before submitting.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
