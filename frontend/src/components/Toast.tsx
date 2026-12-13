import { useCallback, useState, type ReactNode } from 'react'
import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { ToastContext, type ToastKind } from '../hooks/useToast'

interface Toast {
  id: number
  kind: ToastKind
  message: string
}

/** Shows short lived notifications in the corner of the screen. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const show = useCallback((message: string, kind: ToastKind = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((current) => [...current, { id, kind, message }])
    setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), 4000)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto flex w-full max-w-sm animate-fade-up items-start gap-3 rounded-xl border border-line-strong bg-elevated px-4 py-3 body-6 text-fg shadow-2xl shadow-black/30">
            {t.kind === 'success' ? (
              <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" weight="fill" aria-hidden="true" />
            ) : (
              <WarningCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" weight="fill" aria-hidden="true" />
            )}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
