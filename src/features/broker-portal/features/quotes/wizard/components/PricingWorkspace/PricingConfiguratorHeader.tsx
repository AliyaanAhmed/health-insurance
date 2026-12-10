import {
  FileSpreadsheetIcon,
  RefreshCwIcon,
  RotateCwIcon,
  SlidersHorizontalIcon,
  UsersIcon,
} from '../../../../../components/icons'
import { Button } from '../../../../../components/ui/Button'
import { Tabs } from '../../../../../components/ui/Navigation'
import { formatDateTime } from '../../../../../lib/formatters'

export function PricingConfiguratorHeader({
  categories,
  category,
  section,
  calculatedAt,
  onCategory,
  onSection,
  onRecalculate,
  onReset,
}: {
  categories: readonly string[]
  category: string
  section: string
  calculatedAt: Date
  onCategory: (letter: string) => void
  onSection: (id: string) => void
  onRecalculate: () => void
  onReset: () => void
}) {
  return (
    <header className="pricing-configurator-header">
      <div className="pricing-settings-category">
        <div className="pricing-category-tabs">
          <Tabs
            label="Category selector"
            value={`pricing-${category}`}
            onChange={(id) => onCategory(id.slice('pricing-'.length))}
            tabs={categories.map((letter) => ({
              id: `pricing-${letter}`,
              label: `Category ${letter}`,
            }))}
          />
        </div>
        <div className="pricing-settings-actions">
          <small>
            Calculated <strong>{formatDateTime(calculatedAt)}</strong>
          </small>
          <Button
            className="pricing-recalculate"
            size="sm"
            variant="secondary"
            icon={RefreshCwIcon}
            onClick={onRecalculate}
          >
            Recalculate
          </Button>
          <Button
            size="sm"
            variant="secondary"
            icon={RotateCwIcon}
            aria-label="Reset category benefits and riders"
            onClick={onReset}
          >
            Reset
          </Button>
        </div>
      </div>
      <div className="pricing-settings-nav">
        <Tabs
          label="Configuration sections"
          value={section}
          onChange={onSection}
          tabs={[
            {
              id: 'benefits',
              label: 'Benefits & riders',
              icon: <SlidersHorizontalIcon aria-hidden />,
            },
            {
              id: 'contributions',
              label: 'Contributions & commission',
              icon: <UsersIcon aria-hidden />,
            },
            { id: 'rates', label: 'Rates & factors', icon: <FileSpreadsheetIcon aria-hidden /> },
          ]}
        />
      </div>
    </header>
  )
}
