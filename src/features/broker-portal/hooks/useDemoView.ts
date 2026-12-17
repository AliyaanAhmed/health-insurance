import { useBroker } from '../state/BrokerProvider'
import * as React from 'react'
export function useDemoView(e = 450) {
  const { viewState } = useBroker()
  const [r, a] = React.useState(e <= 0)
  const [s, i] = React.useState(0)
  React.useEffect(() => {
    if (e <= 0) {
      a(true)
      return
    }
    a(false)
    const c = setTimeout(() => a(true), e)
    return () => clearTimeout(c)
  }, [e, s])
  return { state: r ? viewState : 'loading', retry: () => i((c) => c + 1) }
}
