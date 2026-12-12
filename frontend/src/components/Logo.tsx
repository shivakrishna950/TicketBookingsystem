import { Ticket } from 'lucide-react'

/** Eventra wordmark with a gradient ticket badge. */
export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-lg shadow-brand-500/30">
        <Ticket className="h-5 w-5 -rotate-12 text-white" aria-hidden="true" />
      </span>
      <span className={`font-display text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-fg'}`}>Eventra</span>
    </span>
  )
}
