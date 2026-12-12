import { CalendarDays, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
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
  const style = categoryStyles[event.category]
  const lowStock = event.seatsAvailable > 0 && event.seatsAvailable <= 10

  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:border-line-strong hover:shadow-xl hover:shadow-brand-500/10">
      <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${style.gradient}`}>
        {event.imageUrl ? (
          <img src={assetUrl(event.imageUrl)} alt={event.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-6xl opacity-90 drop-shadow-lg transition duration-500 group-hover:scale-110" aria-hidden="true">
            {style.icon}
          </span>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/10" />
        <span className="absolute left-3 top-3 rounded-md bg-black/40 px-2 py-0.5 font-mono text-xs text-white/90 backdrop-blur">{event.code}</span>
        <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-slate-900 shadow-lg">{formatPrice(event.price)}</span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <CategoryBadge category={event.category} />
        </div>

        <h3 className="text-lg font-semibold leading-tight text-fg">{event.name}</h3>

        <dl className="space-y-1 text-sm text-muted">
          <div className="flex items-center gap-2">
            <dt className="sr-only">When</dt>
            <CalendarDays className="h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
            <dd>{formatDateTime(event.startsAt)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Where</dt>
            <MapPin className="h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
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
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
            </button>
            <button type="button" className="btn-secondary flex-1 px-2 py-1.5 text-xs" onClick={() => onAddSeats(event)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add seats
            </button>
            <button type="button" className="btn-danger flex-1 px-2 py-1.5 text-xs" onClick={() => onDelete(event)}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
