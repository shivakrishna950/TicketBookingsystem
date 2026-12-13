import { CalendarBlankIcon, MapPinIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import type { EventItem } from '../types'
import { assetUrl } from '../api/client'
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
  const { icon: CategoryIcon, tint } = categoryStyles[event.category]
  const lowStock = event.seatsAvailable > 0 && event.seatsAvailable <= 10

  return (
    <article className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:border-line-strong">
      <div className="relative h-48 overflow-hidden bg-subtle">
        {event.imageUrl ? (
          <img src={assetUrl(event.imageUrl)} alt={event.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <CategoryIcon className={`h-16 w-16 transition duration-500 group-hover:scale-110 ${tint}`} weight="duotone" />
          </span>
        )}
        <span className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-0.5 font-mono caption-5 text-white backdrop-blur">{event.code}</span>
        <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1 font-mono body-4 text-black shadow-lg">{formatPrice(event.price)}</span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div>
          <CategoryBadge category={event.category} />
        </div>

        <h3 className="heading-6 text-fg">{event.name}</h3>

        <dl className="space-y-1 body-6 text-muted">
          <div className="flex items-center gap-2">
            <dt className="sr-only">When</dt>
            <CalendarBlankIcon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <dd>{formatDateTime(event.startsAt)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Where</dt>
            <MapPinIcon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <dd>{event.venue}</dd>
          </div>
        </dl>

        {event.description && <p className="line-clamp-2 body-6 text-muted">{event.description}</p>}

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className={`body-5 ${event.seatsAvailable === 0 ? 'text-rose-600 dark:text-rose-400' : lowStock ? 'text-amber-700 dark:text-amber-300' : 'text-accent'}`}>
            {seatsLabel(event.seatsAvailable)}
          </span>
          <button type="button" className="btn-primary" disabled={blockedReason !== null} onClick={() => onBook(event)}>
            {blockedReason ?? 'Book'}
          </button>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-3">
            <button type="button" className="btn-secondary btn-sm flex-1" onClick={() => onEdit(event)}>
              <PencilSimpleIcon className="h-4 w-4" aria-hidden="true" /> Edit
            </button>
            <button type="button" className="btn-secondary btn-sm flex-1" onClick={() => onAddSeats(event)}>
              <PlusIcon className="h-4 w-4" aria-hidden="true" /> Add seats
            </button>
            <button type="button" className="btn-danger btn-sm flex-1" onClick={() => onDelete(event)}>
              <TrashIcon className="h-4 w-4" aria-hidden="true" /> Delete
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
