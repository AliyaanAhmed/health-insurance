import type { ReactNode } from 'react'
import { ErrorState, LoadingTable } from './Feedback'
export function ResultState({
  state,
  retry,
  empty,
  children,
  cols = 5,
}: {
  state: string
  retry: () => void
  empty?: ReactNode
  children?: ReactNode
  cols?: number
}) {
  return state === 'loading' ? (
    <LoadingTable rows={6} cols={cols} />
  ) : state === 'error' ? (
    <ErrorState onRetry={retry} />
  ) : state === 'empty' ? (
    empty
  ) : (
    children
  )
}
