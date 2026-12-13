import type { ReactNode } from 'react'
import { WarningOctagonIcon } from '@phosphor-icons/react'

/** Skeleton cards shaped like the real event cards. */
export function LoadingGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading" role="status">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card h-96 animate-pulse overflow-hidden">
          <div className="h-48 bg-subtle" />
          <div className="space-y-3 p-6">
            <div className="h-4 w-1/3 rounded bg-subtle-2" />
            <div className="h-6 w-2/3 rounded bg-subtle-2" />
            <div className="h-4 w-1/2 rounded bg-subtle" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** A composed empty view: icon, title, guidance and an optional next step. */
export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-4 px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-subtle text-accent [&>svg]:h-6 [&>svg]:w-6" aria-hidden="true">
        {icon}
      </span>
      <h2 className="heading-6 text-fg">{title}</h2>
      {children && <div className="max-w-md body-3 text-muted">{children}</div>}
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="card flex flex-col items-center gap-4 border-rose-500/30 px-6 py-12 text-center">
      <WarningOctagonIcon className="h-6 w-6 text-rose-500" aria-hidden="true" />
      <p className="body-3 text-rose-700 dark:text-rose-300">{message}</p>
      <button type="button" className="btn-secondary" onClick={onRetry}>
        Try again
      </button>
    </div>
  )
}
