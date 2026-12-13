import type { Booking } from '../types'
import { assetUrl } from '../api/client'
import { canCancelBooking, hasStarted } from '../lib/eventRules'
import { formatAmount, formatDateTime } from '../lib/format'
import CategoryBadge from './CategoryBadge'
import { categoryStyles } from '../lib/categoryStyles'

interface BookingCardProps {
  booking: Booking
  onCancel: (booking: Booking) => void
}

/** One row on the My Bookings page. */
export default function BookingCard({ booking, onCancel }: BookingCardProps) {
  const { event } = booking
  const cancelled = booking.status === 'CANCELLED'
  const started = hasStarted(event)
  const CategoryIcon = categoryStyles[event.category].icon

  return (
    <article className={`card flex flex-col gap-4 p-4 sm:flex-row sm:items-center ${cancelled ? 'opacity-60' : ''}`}>
      {event.imageUrl ? (
        <img src={assetUrl(event.imageUrl)} alt={event.name} loading="lazy" className="h-20 w-full shrink-0 rounded-lg object-cover sm:w-28" />
      ) : (
        <div className="flex h-20 w-full shrink-0 items-center justify-center rounded-lg bg-subtle sm:w-28" aria-hidden="true">
          <CategoryIcon className={`h-8 w-8 ${categoryStyles[event.category].tint}`} weight="duotone" />
        </div>
      )}

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate title-3 text-fg">{event.name}</h3>
          <CategoryBadge category={event.category} />
          <span
            className={`rounded-full px-2 py-0.5 caption-4 ring-1 ${
              cancelled ? 'bg-slate-500/15 text-soft ring-slate-500/30' : 'bg-brand-500/10 text-brand-700 ring-brand-500/25 dark:text-brand-300'
            }`}
          >
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </span>
        </div>
        <p className="body-6 text-muted">
          {formatDateTime(event.startsAt)} · {event.venue}
        </p>
        <p className="caption-5 text-faint">
          Booked {formatDateTime(booking.bookedAt)}
          {booking.cancelledAt && ` · Cancelled ${formatDateTime(booking.cancelledAt)}`}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <div className="text-right">
          <p className="body-6 text-muted">{booking.tickets === 1 ? '1 ticket' : `${booking.tickets} tickets`}</p>
          <p className="font-mono title-2 text-fg">{formatAmount(booking.totalPrice)}</p>
        </div>
        {canCancelBooking(booking) ? (
          <button type="button" className="btn-danger btn-sm" onClick={() => onCancel(booking)}>
            Cancel booking
          </button>
        ) : (
          !cancelled && started && <span className="caption-5 text-faint">Event has started</span>
        )}
      </div>
    </article>
  )
}
