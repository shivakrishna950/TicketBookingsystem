import type { ReactNode } from 'react'

export function LoadingGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading" role="status">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card h-80 animate-pulse overflow-hidden">
          <div className="h-28 bg-subtle" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-1/3 rounded bg-subtle-2" />
            <div className="h-5 w-2/3 rounded bg-subtle-2" />
            <div className="h-4 w-1/2 rounded bg-subtle" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="text-5xl" aria-hidden="true">
        {icon}
      </span>
      <h2 className="text-xl font-semibold text-fg">{title}</h2>
      {children && <div className="max-w-md text-muted">{children}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="card flex flex-col items-center gap-4 border-rose-500/30 px-6 py-12 text-center">
      <p className="text-rose-600 dark:text-rose-300">{message}</p>
      <button type="button" className="btn-secondary" onClick={onRetry}>
        Try again
      </button>
    </div>
  )
}
