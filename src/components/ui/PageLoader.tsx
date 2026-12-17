import { DashboardLoader } from './DashboardLoader'

/** Health-request loader compatibility wrapper using the shared light loader design. */
export function PageLoader({
  label = 'Opening your inquiry',
  description = 'Your cover details, coming together.',
  allowBack = true,
  embedded = false,
}: {
  label?: string
  description?: string
  allowBack?: boolean
  embedded?: boolean
}) {
  return (
    <DashboardLoader
      inline={embedded}
      label={label}
      description={description}
      allowBack={allowBack}
      id={embedded ? undefined : 'main-content'}
    />
  )
}
