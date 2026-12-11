import type { BrokerQuote } from '../../../../state/BrokerProvider'
import { Button } from '../../../../components/ui/Button'
import { Badge, EmptyState } from '../../../../components/ui/Feedback'
import { useToast } from '../../../../components/ui/ToastProvider'
import { DownloadIcon } from '../../../../components/icons'
import { formatAed } from '../../../../lib/formatters'
import { downloadText, encodeCsv } from '../../../../lib/downloads'

export function QuoteCensus({ quote, onEdit }: { quote: BrokerQuote; onEdit: () => void }) {
  const rates = new Map(quote.pricing?.memberRows.map((member) => [member.id, member]))
  const notify = useToast()
  return quote.census.length === 0 ? (
    <EmptyState
      title="No census uploaded"
      body="Continue the quote to upload a census."
      action={<Button onClick={onEdit}>{'Continue quote'}</Button>}
    />
  ) : (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-h3">{quote.census.length} members</h2>
          <p className="text-caption text-muted">Employee and dependant records</p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          icon={DownloadIcon}
          onClick={() => {
            downloadText(
              'census.csv',
              encodeCsv([
                [
                  'Employee No',
                  'Name',
                  'Relation',
                  'DOB',
                  'Gender',
                  'Marital',
                  'Nationality',
                  'Visa emirate',
                  'Category',
                  'Member type',
                ],
                ...quote.census.map((member) => [
                  member.employeeNo,
                  member.name,
                  member.relation,
                  member.dob,
                  member.gender,
                  member.marital,
                  member.nationality,
                  member.visaEmirate,
                  member.category,
                  member.memberType,
                ]),
              ]),
            )
            notify('Census exported', 'info')
          }}
        >
          Export CSV
        </Button>
      </div>
      <div className="max-h-[480px] overflow-auto">
        <table className="w-full min-w-[960px]">
          <thead className="sticky top-0">
            <tr>
              {[
                '#',
                'Employee No',
                'Name',
                'Relation',
                'DOB',
                'Age',
                'Gender',
                'Marital',
                'Category',
                'Type',
                'Premium',
                'MAF',
              ].map((member) => (
                <th
                  key={member}
                  className={`wf-th ${['Age', 'Premium'].includes(member) ? 'text-end' : ''}`}
                >
                  {member}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {quote.census.map((member, index) => {
              const rate = rates.get(member.id)
              return (
                <tr key={member.id}>
                  <td className="wf-td text-muted">{index + 1}</td>
                  <td className="wf-td">{member.employeeNo}</td>
                  <td className="wf-td">{member.name}</td>
                  <td className="wf-td">{member.relation}</td>
                  <td className="wf-td">{member.dob}</td>
                  <td className="wf-td num">{rate?.age ?? '?'}</td>
                  <td className="wf-td">{member.gender}</td>
                  <td className="wf-td">{member.marital}</td>
                  <td className="wf-td">{member.category}</td>
                  <td className="wf-td">{member.memberType}</td>
                  <td className="wf-td num">{rate ? formatAed(rate.premium, { dp: 0 }) : '?'}</td>
                  <td className="wf-td">
                    {rate?.maf ? <Badge tone="info">{'Required'}</Badge> : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
