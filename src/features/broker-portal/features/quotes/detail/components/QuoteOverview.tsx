import { QuotePremium } from './QuotePremium'
import type { BrokerQuote } from '../../../../state/BrokerProvider'
import { Alert } from '../../../../components/ui/Feedback'
import { Illustration } from '../../../../components/ui/Illustration'
import { Button } from '../../../../components/ui/Button'
import { DetailItem } from '../../../../components/ui/PageLayout'
import { AiResult } from '../../../../components/ai/AiFeedback'
import { SendIcon } from '../../../../components/icons'
import { demoRoles } from '../../../../data/demoQuotes'
import { formatTpa, getPlan } from '../../../../data/planCatalog'
import { formatAed, formatDate, formatNumber } from '../../../../lib/formatters'
import { summarizeQuote } from '../../model/aiSuggestions'

export function QuoteOverview({
  quote,
  onSendMaf,
  onProposal,
  onTab,
}: {
  quote: BrokerQuote
  onSendMaf: () => void
  onProposal: () => void
  onTab: (tab: string) => void
}) {
  const pricing = quote.pricing
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {quote.status === 'accepted' && !quote.maf && (
          <div className="flex flex-wrap items-center gap-4 rounded-lg border border-primary/30 bg-primary-soft p-5">
            <Illustration name="envelope" className="h-16 w-20 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold">
                {'Client accepted this quote. Next step: send Member Application Forms (MAF)'}
              </p>
              <p className="text-caption text-wf-700">
                {
                  'Each employee completes one form for themselves and their dependants. Underwriting needs them before binding.'
                }
              </p>
            </div>
            <Button icon={SendIcon} onClick={onSendMaf}>
              {'Send MAF'}
            </Button>
          </div>
        )}
        <AiResult
          area="quote"
          title="Quote summary"
          actions={<span className="text-caption text-muted">Status brief</span>}
          deps={[quote.status, quote.updatedAt]}
          generate={() => summarizeQuote(quote)}
          copyText={(g) => `Stage: ${g.stage}
What happened: ${g.happened}
Next: ${g.next}
Blockers: ${g.blockers.join(', ') || 'None'}`}
          render={(g) => (
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-caption text-muted">{'Current stage'}</dt>
                <dd className="font-medium">{g.stage}</dd>
              </div>
              <div>
                <dt className="text-caption text-muted">{'Blockers'}</dt>
                <dd>{g.blockers.length ? g.blockers.join(' · ') : 'None'}</dd>
              </div>
              <div>
                <dt className="text-caption text-muted">{'What happened'}</dt>
                <dd>{g.happened}</dd>
              </div>
              <div>
                <dt className="text-caption text-muted">{'What’s next'}</dt>
                <dd>{g.next}</dd>
              </div>
            </dl>
          )}
        />
        {quote.status === 'under_review' && pricing && pricing.mafCount > 0 && (
          <Alert
            type="warning"
            title="Action needed"
            action={
              <Button size="sm" variant="secondary" onClick={() => onTab('documents')}>
                {'Upload MAFs'}
              </Button>
            }
          >
            {pricing.mafCount}
            {' member'}
            {pricing.mafCount > 1 ? 's need' : ' needs'}
            {' a Medical Application Form before underwriting can finish.'}
          </Alert>
        )}
        {['quoted'].includes(quote.status) && (
          <Alert
            type="success"
            title="Ready to send"
            action={
              <Button size="sm" onClick={onProposal}>
                {'Preview proposal'}
              </Button>
            }
          >
            {'Underwriting approved this quote. Send the proposal to the client.'}
          </Alert>
        )}
        <dl className="grid gap-4 sm:grid-cols-3">
          <DetailItem label="TPA" value={formatTpa(getPlan(quote.categories[0]?.planId)?.tpa)} />
          <DetailItem label="Industry" value={quote.industry} />
          <DetailItem label="Categories" value={quote.categoryCount} />
          <DetailItem
            label="Policy period"
            value={`${formatDate(quote.startDate)} – ${formatDate(quote.endDate)}`}
          />
          <DetailItem label="Members" value={pricing ? formatNumber(pricing.members) : '—'} />
          <DetailItem label="MAF required" value={pricing ? pricing.mafCount : '—'} />
          <DetailItem
            label="Commission"
            value={`${quote.commissionPct}% HSB · ${Number(quote.commissionPct) / 2}% LSB`}
          />
          <DetailItem label="Sales agent" value={quote.salesAgent || '—'} />
          <DetailItem
            label="Previously insured"
            value={quote.previouslyInsured ? quote.previousInsurer : 'No'}
          />
        </dl>
        <div
          className="quote-detail-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Category premiums"
        >
          <table className="w-full">
            <thead>
              <tr>
                <th className="wf-th">{'Category'}</th>
                <th className="wf-th">{'Emirate'}</th>
                <th className="wf-th">{'Plan'}</th>
                <th className="wf-th text-end">{'Members'}</th>
                <th className="wf-th text-end">{'Premium'}</th>
              </tr>
            </thead>
            <tbody>
              {quote.categories.map((g) => {
                const L =
                  pricing == null
                    ? undefined
                    : pricing.categories.find((J) => J.letter === g.letter)
                return (
                  <tr key={g.letter}>
                    <td className="wf-td">{g.letter}</td>
                    <td className="wf-td">{g.emirate}</td>
                    <td className="wf-td">
                      {getPlan(g.planId)
                        ? `${formatTpa(getPlan(g.planId)?.tpa)} · ${getPlan(g.planId)?.name}`
                        : '—'}
                    </td>
                    <td className="wf-td num">{(L == null ? undefined : L.members) ?? '—'}</td>
                    <td className="wf-td num">{L ? formatAed(L.premium, { dp: 0 }) : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <QuotePremium
        pricing={pricing}
        underwriter={{ name: demoRoles.name, onMessage: () => onTab('messages') }}
      />
    </div>
  )
}
