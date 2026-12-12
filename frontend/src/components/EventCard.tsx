import type { EventItem } from '../types'
import { bookingBlockReason } from '../lib/eventRules'
import { formatDateTime, formatPrice } from '../lib/format'
import CategoryBadge from './CategoryBadge'
import { categoryStyles } from '../lib/categoryStyles'

interface EventCardProps {
  event: EventItem
  isAdmin: boolean
  onBook: (event: EventItem) => void
  onEdit: (event: EventItem) => void
  onDelete: (event: EventItem) => void
  onAddSeats: (event: EventItem) => void
}

function seatsLabel(seats: number) {
  if (seats === 0) return 'No seats left'
  return `${seats} ${seats === 1 ? 'seat' : 'seats'} left`
}

/** One event in the grid, with the Book button and (for admins) management actions. */
export default function EventCard({ event, isAdmin, onBook, onEdit, onDelete, onAddSeats }: EventCardProps) {
  const blockedReason = bookingBlockReason(event)
  const style = categoryStyles[event.category]
  const lowStock = event.seatsAvailable > 0 && event.seatsAvailable <= 10

  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:border-line-strong hover:shadow-xl hover:shadow-brand-500/10">
      <div className={`relative flex h-28 items-end bg-gradient-to-br p-4 ${style.gradient}`}>
        <span className="absolute right-4 top-3 text-4xl opacity-80 transition group-hover:scale-110" aria-hidden="true">
          {style.icon}
        </span>
        <span className="rounded-md bg-black/30 px-2 py-0.5 font-mono text-xs text-white/90">{event.code}</span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-2">
          <CategoryBadge category={event.category} />
          <span className="text-lg font-bold text-fg">{formatPrice(event.price)}</span>
        </div>

        <h3 className="text-lg font-semibold leading-tight text-fg">{event.name}</h3>

        <dl className="space-y-1 text-sm text-muted">
          <div className="flex gap-2">
            <dt className="sr-only">When</dt>
            <span aria-hidden="true">📅</span>
            <dd>{formatDateTime(event.startsAt)}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="sr-only">Where</dt>
            <span aria-hidden="true">📍</span>
            <dd>{event.venue}</dd>
          </div>
        </dl>

        {event.description && <p className="line-clamp-2 text-sm text-muted">{event.description}</p>}

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className={`text-sm font-medium ${event.seatsAvailable === 0 ? 'text-rose-600 dark:text-rose-400' : lowStock ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
            {seatsLabel(event.seatsAvailable)}
          </span>
          <button type="button" className="btn-primary" disabled={blockedReason !== null} onClick={() => onBook(event)}>
            {blockedReason ?? 'Book'}
          </button>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-3">
            <button type="button" className="btn-secondary flex-1 px-2 py-1.5 text-xs" onClick={() => onEdit(event)}>
              Edit
            </button>
            <button type="button" className="btn-secondary flex-1 px-2 py-1.5 text-xs" onClick={() => onAddSeats(event)}>
              Add seats
            </button>
            <button type="button" className="btn-danger flex-1 px-2 py-1.5 text-xs" onClick={() => onDelete(event)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
