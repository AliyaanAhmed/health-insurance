import { AiResult } from '../../../components/ai/AiFeedback'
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

  return (
    <div className="review-workspace">
      <style>{styles}</style>
      <AiResult
        className="review-ai-summary"
        area="review"
        title="Quote summary"
        actions={<span className="review-pill review-ai-context">Underwriting brief</span>}
        deps={[draft, pricing]}
        generate={() => draftQuoteSummary(draft, pricing)}
        emptyText="Price the quote to get a summary."
        copyText={(items) => items.join('\n')}
        render={(items) => (
          <ul className="review-summary-list">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      />
      <ReviewApplication draft={draft} pricing={pricing} goTo={goTo} />
      <ReviewAttachments attachments={draft.attachments} update={update} />
      <section className="review-card review-notes" aria-label="Notes and declaration">
        <h2 className="review-heading-icon">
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
