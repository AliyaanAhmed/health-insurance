import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeftIcon as ArrowLeft,
  DownloadIcon as DownloadSimple,
  SendIcon as PaperPlaneTilt,
  LayersIcon as Stack,
  FileTextIcon as FileText,
  ShieldCheckIcon as ShieldCheck,
  PenLineIcon as PenNib,
  MailIcon as EnvelopeSimple,
  EyeIcon as Eye,
  EyeOffIcon as EyeSlash,
  CircleCheckIcon as CheckCircle,
} from '../../components/icons'
import { useBroker } from '../../state/BrokerProvider'
import { DashboardLoader } from '../../../../components/ui/DashboardLoader'
import { Button } from '../../components/ui/Button'
import { Breadcrumb } from '../../components/ui/Navigation'
import { EmptyState } from '../../components/ui/Feedback'
import { AiResult } from '../../components/ai/AiFeedback'
import { draftProposalSummary } from './model/aiSuggestions'
import { formatDate } from '../../lib/formatters'
import { getPlan, formatTpa } from '../../data/planCatalog'
import { ProposalPreview } from './detail/components/ProposalPreview/ProposalPreview'
import { printProposal } from './detail/components/ProposalPreview/printProposal'
import styles from './detail/components/ProposalPreview/styles/proposal-studio.css?inline'

export function ProposalPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getQuote, quoteStorageReady } = useBroker()
  const quote = getQuote(id)
  const [page, setPage] = useState(0)
  const [showSummary, setShowSummary] = useState(true)
  if (!quote && !quoteStorageReady) return <DashboardLoader inline label="Loading saved proposal" />
  if (!quote)
    return (
      <EmptyState
        title="Quote not found"
        body="Return to Quotes to choose an available quote."
        action={<Button onClick={() => navigate('/quotes')}>Back to quotes</Button>}
      />
    )
  const categories = quote.categories.filter((category) => category.planId)
  const pages = [
    { title: 'Cover & pricing', detail: 'Summary, selected plans, totals', icon: FileText },
    ...categories.map((c) => ({
      title: `Table of benefits · Category ${c.letter}`,
      detail: `${formatTpa(getPlan(c.planId)?.tpa)} · ${getPlan(c.planId)?.name ?? c.planId}`,
      icon: ShieldCheck,
    })),
    { title: 'Client acceptance', detail: 'Terms & authorized signature', icon: PenNib },
  ]
  const current = Math.min(page, pages.length - 1)
  return (
    <div className="proposal-studio">
      <style>{styles}</style>
      <Breadcrumb
        items={[
          { label: 'Quotes', to: '/quotes' },
          { label: quote.company, to: `/quotes/${quote.id}` },
          { label: 'Proposal PDF' },
        ]}
      />
      <header className="proposal-studio-heading">
        <div>
          <button className="proposal-back" onClick={() => navigate(`/quotes/${quote.id}`)}>
            <ArrowLeft aria-hidden />
            Back to quote
          </button>
          <div>
            <h1 className="text-h1">Proposal PDF preview</h1>
            <span className="proposal-ready">
              <CheckCircle aria-hidden />
              {pages.length} pages · {quote.pricing ? 'Ready' : 'Not priced'}
            </span>
          </div>
          <p>
            {quote.id} /{quote.version} · {quote.company} · Issued{' '}
            {formatDate(quote.generatedAt ?? quote.updatedAt)}
          </p>
        </div>
        <div className="proposal-studio-actions">
          <Button
            variant="secondary"
            icon={DownloadSimple}
            onClick={() => printProposal()}
            title="Choose Save as PDF in the print dialog"
          >
            Download PDF
          </Button>
          <Button
            icon={PaperPlaneTilt}
            onClick={() => navigate(`/quotes/${quote.id}?sendProposal=1`)}
          >
            Send to client
          </Button>
        </div>
      </header>
      <div className="proposal-studio-grid">
        <aside className="proposal-studio-rail">
          <AiResult
            area="quote"
            title="AI-drafted executive summary"
            deps={[quote]}
            generate={() => (quote.pricing ? draftProposalSummary(quote) : null)}
            emptyText="Finalize the quote pricing to prepare the executive summary."
            copyText={(text) => text}
            render={(text) => (
              <>
                <p>{text}</p>
                <div className="proposal-summary-controls">
                  <button
                    type="button"
                    aria-pressed={showSummary}
                    onClick={() => setShowSummary(!showSummary)}
                  >
                    {showSummary ? <Eye aria-hidden /> : <EyeSlash aria-hidden />}
                    {showSummary ? 'Shown on Page 1' : 'Hidden from Page 1'}
                  </button>
                  <details>
                    <summary>Why?</summary>
                    <p>
                      Generated from this quote’s selected plans, census, policy dates, fees and
                      VAT. Review before sending.
                    </p>
                  </details>
                </div>
              </>
            )}
          />
          <section className="proposal-studio-card">
            <h2>
              <Stack aria-hidden />
              Document pages<span>{pages.length} pages</span>
            </h2>
            <div className="proposal-page-nav" role="group" aria-label="Proposal PDF pages">
              {pages.map(({ title, detail, icon: Icon }, index) => (
                <button
                  key={title}
                  type="button"
                  aria-pressed={current === index}
                  onClick={() => setPage(index)}
                >
                  <Icon aria-hidden />
                  <span>
                    <strong>
                      Page {index + 1} · {title}
                    </strong>
                    <small>{detail}</small>
                  </span>
                  <em>P.{index + 1}</em>
                </button>
              ))}
            </div>
          </section>
          <section className="proposal-studio-card">
            <h2>
              <EnvelopeSimple aria-hidden />
              Client delivery
            </h2>
            <dl className="proposal-delivery">
              <dt>Recipient</dt>
              <dd>{quote.contact.email || 'Not provided'}</dd>
              <dt>Issued</dt>
              <dd>{formatDate(quote.generatedAt ?? quote.updatedAt)}</dd>
              <dt>Valid until</dt>
              <dd>{formatDate(quote.validUntil)}</dd>
              <dt>Underwriter</dt>
              <dd>Group Medical Underwriting</dd>
            </dl>
          </section>
        </aside>
        <section className="proposal-canvas" aria-label="PDF document preview">
          <header>
            <span>
              <FileText aria-hidden />
              A4 Portrait · Page {current + 1} of {pages.length}
            </span>
            <span>Proposal preview</span>
          </header>
          <ProposalPreview quote={quote} activePage={current} showSummary={showSummary} />
        </section>
      </div>
    </div>
  )
}
