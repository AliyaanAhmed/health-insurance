import * as React from 'react'
import { CircleCheckIcon, CircleExclamationPointIcon, CloseIcon, InfoIcon } from '../icons'
type ToastTone = 'success' | 'info' | 'error'
type Toast = { id: string; text: string; type: ToastTone }
type Notify = (message: string, tone?: ToastTone) => void

const ToastContext = React.createContext<Notify>(() => {})
export function ToastProvider({ children }: React.PropsWithChildren) {
  const [t, r] = React.useState<Toast[]>([])
  const a = React.useCallback<Notify>((s, i = 'success') => {
    const l = Math.random().toString(36).slice(2)
    r((c) => [...c, { id: l, text: s, type: i }])
    setTimeout(() => r((c) => c.filter((o) => o.id !== l)), 4e3)
  }, [])
  return (
    <ToastContext.Provider value={a}>
      {children}
      <div
        className="pointer-events-none fixed bottom-24 end-6 z-50 flex w-80 flex-col gap-2"
        aria-live="polite"
      >
        {t.map((s) => (
          <div
            key={s.id}
            className={`pointer-events-auto flex items-start gap-3 rounded border bg-white p-4 shadow-lg ${s.type === 'error' ? 'border-danger/40' : 'border-line'}`}
          >
            {s.type === 'error' ? (
              <CircleExclamationPointIcon className="h-5 w-5 text-danger" aria-hidden />
            ) : s.type === 'info' ? (
              <InfoIcon className="h-5 w-5 text-primary" aria-hidden />
            ) : (
              <CircleCheckIcon className="h-5 w-5 text-success" aria-hidden />
            )}
            <p className="flex-1 text-body">{s.text}</p>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => r((i) => i.filter((l) => l.id !== s.id))}
            >
              <CloseIcon className="h-4 w-4 text-muted" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
export const useToast = () => React.useContext(ToastContext)
