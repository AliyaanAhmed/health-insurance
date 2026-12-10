import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { emirates } from '../../../../data/planCatalog'
import { toIsoDate, today } from '../../../../lib/formatters'
import { DashboardDrawer } from '../DashboardDrawer/DashboardDrawer'
import { SearchSelect, TextInput } from '../../../../components/ui/Fields'
import { DatePicker } from '../../../../components/shared/DatePicker/DatePicker'
import { BuildingComplexIcon, MapIcon } from '../../../../components/icons'

export function CreateQuoteDrawer({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const formId = useId()
  const [company, setCompany] = useState('')
  const [emirate, setEmirate] = useState('Dubai')
  const [startDate, setStartDate] = useState(() => {
    const now = today()
    return toIsoDate(new Date(now.getFullYear(), now.getMonth() + 3, 1))
  })
  return (
    <DashboardDrawer
      eyebrow="New quote"
      title="Create SME health quote"
      onClose={onClose}
      primary={
        <button type="submit" form={formId} className="bd-primary">
          Continue to census
        </button>
      }
    >
      <form
        id={formId}
        className="bd-create-form"
        onSubmit={(event) => {
          event.preventDefault()
          if (!company.trim()) return
          navigate('/quotes/new', { state: { quotePrefill: { company, emirate, startDate } } })
        }}
      >
        <TextInput
          label="Company name"
          required
          prefix={<BuildingComplexIcon className="h-4 w-4" aria-hidden />}
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          placeholder="e.g., Horizon Logistics LLC"
        />
        <SearchSelect
          label="Visa emirate"
          required
          options={emirates}
          value={emirate}
          onChange={setEmirate}
          placeholder="Search emirates"
          prefix={<MapIcon className="h-4 w-4" aria-hidden />}
        />
        <DatePicker
          label="Policy start date"
          required
          min={toIsoDate(today())}
          value={startDate}
          onChange={setStartDate}
        />
      </form>
    </DashboardDrawer>
  )
}
