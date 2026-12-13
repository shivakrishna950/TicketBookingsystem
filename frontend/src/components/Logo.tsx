import { TicketIcon } from '@phosphor-icons/react'

/** Eventra wordmark: a flat emerald badge with a ticket. */
export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-black">
        <TicketIcon className="h-5 w-5 -rotate-12" weight="fill" aria-hidden="true" />
      </span>
      <span className="heading-6 text-fg">Eventra</span>
    </span>
  )
}
