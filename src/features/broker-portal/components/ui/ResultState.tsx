import type { ReactNode } from 'react'
import { DashboardLoader } from '../../../../components/ui/DashboardLoader'
import { ErrorState } from './Feedback'
export function ResultState({
  state,
  retry,
  empty,
  children,
}: {
  state: string
  retry: () => void
  empty?: ReactNode
  children?: ReactNode
}) {
  return state === 'loading' ? (
    <DashboardLoader inline label="Loading results" />
  ) : state === 'error' ? (
    <ErrorState onRetry={retry} />
  ) : state === 'empty' ? (
    empty
  ) : (
    children
  )
}
