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

  return (
    <article className={`card flex flex-col gap-4 p-5 sm:flex-row sm:items-center ${cancelled ? 'opacity-60' : ''}`}>
      {event.imageUrl ? (
        <img src={assetUrl(event.imageUrl)} alt={event.name} loading="lazy" className="h-20 w-full shrink-0 rounded-xl object-cover sm:w-28" />
      ) : (
        <div className={`flex h-20 w-full shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-3xl sm:w-28 ${categoryStyles[event.category].gradient}`} aria-hidden="true">
          {categoryStyles[event.category].icon}
        </div>
      )}

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-semibold text-fg">{event.name}</h3>
          <CategoryBadge category={event.category} />
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
              cancelled ? 'bg-slate-500/15 text-soft ring-slate-500/30' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-500/30'
            }`}
          >
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </span>
        </div>
        <p className="text-sm text-muted">
          {formatDateTime(event.startsAt)} · {event.venue}
        </p>
        <p className="text-xs text-faint">
          Booked {formatDateTime(booking.bookedAt)}
          {booking.cancelledAt && ` · Cancelled ${formatDateTime(booking.cancelledAt)}`}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <div className="text-right">
          <p className="text-sm text-muted">{booking.tickets === 1 ? '1 ticket' : `${booking.tickets} tickets`}</p>
          <p className="text-lg font-bold text-fg">{formatAmount(booking.totalPrice)}</p>
        </div>
        {canCancelBooking(booking) ? (
          <button type="button" className="btn-danger px-3 py-1.5 text-xs" onClick={() => onCancel(booking)}>
            Cancel booking
          </button>
        ) : (
          !cancelled && started && <span className="text-xs text-faint">Event has started</span>
        )}
      </div>
    </article>
  )
}
