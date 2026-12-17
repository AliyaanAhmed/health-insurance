import {
  HeartPulseIcon as Heartbeat,
  CalendarDaysIcon as CalendarBlank,
  UsersIcon as Users,
  LayersIcon as Stack,
  FileTextIcon as FileText,
  PenLineIcon as PenNib,
  ShieldCheckIcon as ShieldCheck,
  LibraryIcon as BookOpen,
} from '../../../../../components/icons'
import { benefitOptions, formatTpa, getPlan } from '../../../../../data/planCatalog'
import { formatAed, formatDate } from '../../../../../lib/formatters'
import { draftProposalSummary } from '../../../model/aiSuggestions'
import type { BrokerQuote } from '../../../../../state/BrokerProvider'
import styles from './styles/proposal-preview.css?inline'
export { styles as proposalStyles }

export function ProposalPreview({
  quote,
  activePage = 0,
  showSummary = true,
}: {
  quote: BrokerQuote
  activePage?: number
  showSummary?: boolean
}) {
  const pricing = quote.pricing
  const categories = quote.categories.filter((category) => category.planId)
  const pages = categories.length + 2
  const summary = draftProposalSummary(quote)
  const footer = (page: number) => (
    <div className="proposal-page-footer">
      <span>
        <BookOpen aria-hidden /> Benefit schedules and client acceptance form part of this proposal.
      </span>
      <span>
        Page {page} / {pages}
      </span>
    </div>
  )
  return (
    <div className="proposal-document">
      <style>{styles}</style>
      <article className="proposal-sheet" hidden={activePage !== 0}>
        <header className="proposal-masthead">
          <div className="proposal-brand">
            <span className="proposal-logo">
              <Heartbeat aria-hidden />
            </span>
            <div>
              <strong>InsureAI</strong> Health<small>SME Group Medical Proposal</small>
            </div>
          </div>
          <div className="proposal-reference">
            <strong>
              Proposal · {quote.id} /{quote.version}
            </strong>
            <span>
              Issued {formatDate(quote.generatedAt ?? quote.updatedAt)} · Valid to{' '}
              {formatDate(quote.validUntil)}
            </span>
          </div>
        </header>
        <div className="proposal-body">
          <div className="proposal-title">
            <span>PREPARED FOR</span>
            <h1>{quote.company}</h1>
            <p>
              {categories
                .map((c) => `Category ${c.letter} · ${getPlan(c.planId)?.name ?? c.planId}`)
                .join(' / ')}
            </p>
          </div>
          <dl className="proposal-facts">
            <div>
              <dt>
                <CalendarBlank aria-hidden />
                Policy period
              </dt>
              <dd>
                {formatDate(quote.startDate)} – {formatDate(quote.endDate)}
              </dd>
            </div>
            <div>
              <dt>
                <Users aria-hidden />
                Covered members
              </dt>
              <dd>{pricing?.members ?? quote.census.length} employees &amp; dependants</dd>
            </div>
            <div>
              <dt>
                <Stack aria-hidden />
                Plan categories
              </dt>
              <dd>
                {quote.categoryCount} {quote.categoryCount === 1 ? 'category' : 'categories'}
              </dd>
            </div>
          </dl>
          {showSummary && (
            <section className="proposal-executive">
              <header>
                <strong>
                  <FileText aria-hidden />
                  Executive summary
                </strong>
                <span>
                  {formatAed(pricing ? pricing.total / Math.max(1, pricing.members) : undefined, {
                    dp: 0,
                  })}{' '}
                  / member
                </span>
              </header>
              <p>{summary}</p>
            </section>
          )}
          <section className="proposal-schedule">
            <header>
              <strong>Schedule of benefits &amp; premium</strong>
              <span>Annual AED</span>
            </header>
            <div className="proposal-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Plan &amp; TPA network</th>
                    <th className="proposal-number">Members</th>
                    <th className="proposal-number">Annual premium</th>
                  </tr>
                </thead>
                <tbody>
                  {quote.categories.map((category) => {
                    const rated = pricing?.categories.find(
                      (item) => item.letter === category.letter,
                    )
                    const plan = rated?.plan ?? getPlan(category.planId)
                    return (
                      <tr key={category.letter}>
                        <td>Category {category.letter}</td>
                        <td>
                          {plan
                            ? `${formatTpa(plan.tpa)} · ${plan.name} (${plan.scope})`
                            : 'No plan selected'}
                        </td>
                        <td className="proposal-number">
                          {rated?.members ??
                            quote.census.filter((m) => m.category === category.letter).length}
                        </td>
                        <td className="proposal-number">
                          {rated ? formatAed(rated.premium) : 'Awaiting pricing'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <dl className="proposal-totals">
              <div>
                <dt>Base premium</dt>
                <dd>{formatAed(pricing?.premium)}</dd>
              </div>
              <div>
                <dt>Basmah / ICP fee</dt>
                <dd>{formatAed(pricing?.icpFee)}</dd>
              </div>
              <div>
                <dt>VAT 5%</dt>
                <dd>{formatAed(pricing?.vat)}</dd>
              </div>
              <div className="proposal-grand-total">
                <dt>Total annual</dt>
                <dd>{formatAed(pricing?.total)}</dd>
              </div>
              <div>
                <dt>Monthly equivalent</dt>
                <dd>{formatAed(pricing ? pricing.total / 12 : undefined)} / mo</dd>
              </div>
            </dl>
          </section>
          {footer(1)}
        </div>
      </article>
      {categories.map((category, index) => {
        const plan = getPlan(category.planId)
        return (
          <article
            className="proposal-sheet"
            key={category.letter}
            hidden={activePage !== index + 1}
          >
            <header className="proposal-section-header">
              <ShieldCheck aria-hidden />
              <div>
                <h2>Table of benefits · Category {category.letter}</h2>
                <p>
                  {plan ? `${formatTpa(plan.tpa)} · ${plan.name}` : category.planId} ·{' '}
                  {quote.census.filter((m) => m.category === category.letter).length} members
                </p>
              </div>
              <span>
                {quote.id} /{quote.version}
              </span>
            </header>
            <div className="proposal-body">
              <table>
                <tbody>
                  {plan &&
                    [
                      ['Annual aggregate limit', formatAed(plan.aal, { dp: 0 })],
                      ['Geographical scope', plan.scope],
                      ['TPA network', plan.network],
                      ['Hospital accommodation', plan.room],
                    ].map(([label, value]) => (
                      <tr key={label}>
                        <td>{label}</td>
                        <td>{value}</td>
                      </tr>
                    ))}
                  {benefitOptions.map((benefit) => (
                    <tr key={benefit.id}>
                      <td>{benefit.name}</td>
                      <td>{category.benefits[benefit.id] ?? benefit.def}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {footer(index + 2)}
            </div>
          </article>
        )
      })}
      <article className="proposal-sheet" hidden={activePage !== pages - 1}>
        <header className="proposal-section-header">
          <PenNib aria-hidden />
          <div>
            <h2>Client acceptance &amp; authorization</h2>
            <p>
              {quote.company} · Proposal {quote.id} /{quote.version}
            </p>
          </div>
          <strong>{formatAed(pricing?.total)}</strong>
        </header>
        <div className="proposal-body">
          <p>
            By signing below, the authorized representative of {quote.company} confirms acceptance
            of the SME Group Medical proposal, benefit schedule, and premium total of{' '}
            {formatAed(pricing?.total)} for the policy period {formatDate(quote.startDate)} –{' '}
            {formatDate(quote.endDate)}.
          </p>
          <div className="proposal-signatures">
            <section>
              <strong>AUTHORIZED SIGNATORY</strong>
              <div className="proposal-signature-box">Signature &amp; company stamp</div>
              <div className="proposal-signature-labels">
                <span>Name &amp; title</span>
                <span>Date: ____ / ____ / ______</span>
              </div>
            </section>
            <section>
              <strong>ISSUED BY INSUREAI HEALTH</strong>
              <p>Group Medical Underwriting</p>
              <small>Valid until {formatDate(quote.validUntil)}</small>
            </section>
          </div>
          {footer(pages)}
        </div>
      </article>
    </div>
  )
}
