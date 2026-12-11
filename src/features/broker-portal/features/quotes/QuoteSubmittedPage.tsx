import { useNavigate, useParams } from 'react-router-dom'
import { useBroker } from '../../state/BrokerProvider'
import { ArrowLeftIcon, CheckIcon, FileTextIcon } from '../../components/icons'
import { formatAed, formatDate } from '../../lib/formatters'
import { Alert, EmptyState } from '../../components/ui/Feedback'
import { Button } from '../../components/ui/Button'
import { Breadcrumb } from '../../components/ui/Navigation'
import styles from './wizard/components/ReviewWorkspace/styles/review.css?inline'

export function QuoteSubmittedPage() {
  const { id } = useParams()
  const { getQuote } = useBroker()
  const navigate = useNavigate()
  const quote = getQuote(id)
  const back = () => navigate('/dashboard', { replace: true })

  if (!quote)
    return (
      <EmptyState
        title="Quote not found"
        action={<Button onClick={back}>Back to dashboard</Button>}
      />
    )

  return (
    <>
      <Breadcrumb
        items={[
          { label: 'Quotes', to: '/quotes' },
          { label: quote.company, to: `/quotes/${quote.id}?tab=overview` },
          { label: 'Quote submitted' },
        ]}
      />
      <div className="review-success">
        <style>{styles}</style>
        <section className="review-card review-success-card" aria-labelledby="review-success-title">
          <div className="review-success-mark">
            <CheckIcon aria-hidden />
          </div>
          <span className="review-pill">{quote.id}</span>
          <h1 id="review-success-title">Quote submitted</h1>
          <p>{quote.company} has been sent to Orient underwriting.</p>
          <dl className="review-success-facts">
            <div>
              <dt>Quote version</dt>
              <dd>{quote.version}</dd>
            </div>
            <div>
              <dt>Total annual premium</dt>
              <dd>{formatAed(quote.pricing?.total)}</dd>
            </div>
            <div>
              <dt>Valid until</dt>
              <dd>{formatDate(quote.validUntil)}</dd>
            </div>
          </dl>
          <div className="review-success-actions">
            <Button icon={ArrowLeftIcon} onClick={back}>
              Back to dashboard
            </Button>
            <Button
              variant="secondary"
              icon={FileTextIcon}
              onClick={() => navigate(`/quotes/${quote.id}?tab=overview`)}
            >
              View quote
            </Button>
          </div>
        </section>
        <Alert type="info" title="What happens next">
          <ol className="review-next-steps">
            <li>Underwriting will review the census and pricing.</li>
            {!!quote.pricing?.mafCount && (
              <li>Upload the required medical application forms from the quote’s Documents tab.</li>
            )}
            <li>You’ll be notified once the proposal is ready to send.</li>
          </ol>
        </Alert>
      </div>
    </>
  )
}
