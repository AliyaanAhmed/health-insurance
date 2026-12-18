import { useId, useState } from 'react'
import {
  BuildingComplexIcon,
  ChevronDownIcon,
  ClipboardListIcon,
  PencilIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  UsersIcon,
  WalletIcon,
} from '../../../../../components/icons'
import { Button } from '../../../../../components/ui/Button'
import { DetailItem } from '../../../../../components/ui/PageLayout'
import { benefitOptions, formatTpa, getPlan } from '../../../../../data/planCatalog'
import { formatAed, formatDate } from '../../../../../lib/formatters'
import { summarizeCensus } from '../../../../../model/census'
import type { QuoteDraft } from '../../../../../model/types'
import type { QuotePricing } from '../../../model/memberPricing'

const sectionIds = ['company', 'census', 'plans', 'benefits', 'pricing']

export function ReviewApplication({
  draft,
  pricing,
  goTo,
}: {
  draft: QuoteDraft
  pricing: QuotePricing | null
  goTo: (step: number) => void
}) {
  const id = useId()
  const [open, setOpen] = useState(() => new Set(sectionIds))
  const census = summarizeCensus(draft.census, draft.startDate)
  const employees = census.relation.Employee ?? 0
  const sections = [
    {
      id: 'company',
      title: 'Company Info',
      summary: `${draft.company} · ${draft.categoryCount} ${draft.categoryCount === 1 ? 'category' : 'categories'} · ${draft.commissionPct}% commission`,
      icon: BuildingComplexIcon,
      step: 0,
      body: (
        <dl className="review-facts review-facts-company">
          <DetailItem label="Company" value={draft.company} />
          <DetailItem label="Trade licence" value={draft.tradeLicence} />
          <DetailItem label="Industry" value={draft.industry} />
          <DetailItem label="Contact" value={`${draft.contact.name} · ${draft.contact.email}`} />
          <DetailItem label="Mobile" value={draft.contact.phone} />
          <DetailItem
            label="Policy period"
            value={`${formatDate(draft.startDate)} – ${formatDate(draft.endDate)}`}
          />
          <DetailItem label="Categories" value={draft.categoryCount} />
          <DetailItem
            label="Previously insured"
            value={draft.previouslyInsured ? draft.previousInsurer || 'Yes' : 'No'}
          />
          <DetailItem label="Commission" value={`${draft.commissionPct}%`} />
        </dl>
      ),
    },
    {
      id: 'census',
      title: 'Census summary',
      summary: `${census.total} members · Avg age ${census.avgAge.toFixed(1)} · ${pricing?.mafCount ?? 0} MAF required`,
      icon: UsersIcon,
      step: 1,
      body: (
        <dl className="review-facts review-facts-census">
          <DetailItem label="Employees" value={employees} />
          <DetailItem label="Dependants" value={census.total - employees} />
          <DetailItem label="Average age" value={census.avgAge.toFixed(1)} />
          <DetailItem label="MAF required" value={pricing?.mafCount ?? 0} />
          <DetailItem label="Census file" value={draft.censusFile?.name ?? 'Manual entry'} />
        </dl>
      ),
    },
    {
      id: 'plans',
      title: 'Selected plans',
      summary: draft.categories
        .map((category) => {
          const plan = getPlan(category.planId)
          return `Category ${category.letter} · ${plan ? `${formatTpa(plan.tpa)} · ${plan.name}` : 'No plan selected'}`
        })
        .join(' · '),
      icon: ShieldCheckIcon,
      step: 2,
      body: (
        <ul className="review-plan-list">
          {draft.categories.map((category) => {
            const plan = getPlan(category.planId)
            return (
              <li key={category.letter}>
                <span>
                  Category {category.letter} · {category.emirate}
                </span>
                <strong>
                  {plan
                    ? `${formatTpa(plan.tpa)} · ${plan.name} (${plan.network})`
                    : 'Select a plan'}
                </strong>
              </li>
            )
          })}
        </ul>
      ),
    },
    {
      id: 'benefits',
      title: 'Benefits',
      icon: SlidersHorizontalIcon,
      step: 3,
      body: (
        <div
          className="review-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Benefits by category"
        >
          <table>
            <thead>
              <tr>
                <th className="wf-th" scope="col">
                  Benefit
                </th>
                {draft.categories.map((category) => (
                  <th className="wf-th" scope="col" key={category.letter}>
                    Category {category.letter}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {benefitOptions.map((benefit) => (
                <tr key={benefit.id}>
                  <th className="wf-td" scope="row">
                    {benefit.name}
                  </th>
                  {draft.categories.map((category) => (
                    <td className="wf-td" key={category.letter}>
                      {category.benefits[benefit.id] || benefit.def}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    {
      id: 'pricing',
      title: 'Pricing',
      summary: pricing ? formatAed(pricing.total) : '',
      icon: WalletIcon,
      step: 3,
      body: pricing ? (
        <div className="review-pricing-grid">
          <div>
            <span>Premium</span>
            <strong>{formatAed(pricing.premium)}</strong>
          </div>
          <div>
            <span>Basmah / ICP fee</span>
            <strong>{formatAed(pricing.icpFee)}</strong>
          </div>
          <div>
            <span>VAT 5%</span>
            <strong>{formatAed(pricing.vat)}</strong>
          </div>
          <div data-total="true">
            <span>Total annual</span>
            <strong>{formatAed(pricing.total)}</strong>
          </div>
        </div>
      ) : (
        <p>Pricing is unavailable.</p>
      ),
    },
  ]

  return (
    <section className="review-application" aria-labelledby={`${id}-heading`}>
      <header className="review-section-heading">
        <div>
          <h2 id={`${id}-heading`} className="review-heading-icon text-h3">
            <span className="review-icon">
              <ClipboardListIcon aria-hidden />
            </span>
            Application details
          </h2>
          <p>Click Edit on any section to jump directly back to that step.</p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setOpen(open.size === sectionIds.length ? new Set() : new Set(sectionIds))}
        >
          {open.size === sectionIds.length ? 'Collapse all' : 'Expand all'}
        </Button>
      </header>
      {sections.map(({ id: sectionId, icon: Icon, title, summary, body, step }) => (
        <section key={sectionId} className="wf-card review-detail">
          <header>
            <button
              type="button"
              className="review-detail-trigger"
              aria-expanded={open.has(sectionId)}
              aria-controls={`${id}-${sectionId}`}
              onClick={() =>
                setOpen((current) => {
                  const next = new Set(current)
                  if (next.has(sectionId)) next.delete(sectionId)
                  else next.add(sectionId)
                  return next
                })
              }
            >
              <span className="review-icon">
                <Icon aria-hidden />
              </span>
              <span className="review-detail-label">
                <strong className="text-body font-semibold text-ink">{title}</strong>
                {summary && <small>{summary}</small>}
              </span>
              <ChevronDownIcon className="review-chevron" aria-hidden />
            </button>
            <Button
              size="sm"
              variant="secondary"
              className="review-edit-button"
              icon={PencilIcon}
              aria-label={`Edit ${title.toLowerCase()}`}
              onClick={() => goTo(step)}
            >
              Edit
            </Button>
          </header>
          <div
            className="review-detail-body"
            id={`${id}-${sectionId}`}
            hidden={!open.has(sectionId)}
          >
            {body}
          </div>
        </section>
      ))}
    </section>
  )
}
