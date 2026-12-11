import type { BrokerQuote } from '../../../../state/BrokerProvider'
import { DetailItem } from '../../../../components/ui/PageLayout'
import { formatDate } from '../../../../lib/formatters'

export function QuoteCompany({
  quote,
  broker,
}: {
  quote: BrokerQuote
  broker: { agency: string; name: string }
}) {
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      <DetailItem label="Company name" value={quote.company} />
      <DetailItem label="Trade licence" value={quote.tradeLicence} />
      <DetailItem label="Industry" value={quote.industry} />
      {quote.regEmirate && <DetailItem label="Emirate of registration" value={quote.regEmirate} />}
      {quote.licenceExpiry && (
        <DetailItem label="Trade licence expiry" value={formatDate(quote.licenceExpiry)} />
      )}
      {quote.website && <DetailItem label="Website" value={quote.website} />}
      <DetailItem
        label="Address"
        value={
          typeof quote.address === 'string'
            ? quote.address
            : [
                quote.address.line,
                quote.address.area,
                quote.address.emirate,
                quote.address.poBox && `P.O. Box ${quote.address.poBox}`,
              ]
                .filter(Boolean)
                .join(', ')
        }
      />
      <DetailItem label="Contact" value={`${quote.contact.name} (${quote.contact.title || '—'})`} />
      <DetailItem label="Email" value={quote.contact.email} />
      <DetailItem label="Mobile" value={quote.contact.phone} />
      <DetailItem label="Broker" value={`${broker.agency} · ${broker.name}`} />
      <DetailItem label="Created" value={formatDate(quote.createdAt)} />
      {quote.totalEmployees !== undefined && quote.totalEmployees !== '' && (
        <DetailItem label="Total employees" value={quote.totalEmployees} />
      )}
      {quote.eligibleEmployees !== undefined && quote.eligibleEmployees !== '' && (
        <DetailItem label="Eligible employees" value={quote.eligibleEmployees} />
      )}
      {!!quote.lines?.length && (
        <DetailItem label="Coverage lines" value={quote.lines.join(', ')} />
      )}
      {quote.previousPolicyEnd && (
        <DetailItem label="Previous policy end" value={formatDate(quote.previousPolicyEnd)} />
      )}
    </dl>
  )
}
