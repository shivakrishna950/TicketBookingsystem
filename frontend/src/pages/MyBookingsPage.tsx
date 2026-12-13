import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheckIcon, CurrencyInrIcon, TicketIcon } from '@phosphor-icons/react'
import type { Booking } from '../types'
import { cancelBooking, listMyBookings } from '../api/bookings'
import { canCancelBooking } from '../lib/eventRules'
import { formatAmount } from '../lib/format'
import BookingCard from '../components/BookingCard'
import ConfirmDialog from '../components/ConfirmDialog'
import { EmptyState, ErrorState } from '../components/StateViews'
import { useToast } from '../hooks/useToast'
import { useAsyncData } from '../hooks/useAsyncData'

export default function MyBookingsPage() {
  const toast = useToast()
  const { data: bookings, error, loading, reload, setData: setBookings } = useAsyncData(listMyBookings)
  const [toCancel, setToCancel] = useState<Booking | null>(null)

  const stats = useMemo(() => {
    const active = (bookings ?? []).filter((b) => b.status === 'CONFIRMED')
    return {
      upcoming: active.filter((b) => canCancelBooking(b)).length,
      tickets: active.reduce((sum, b) => sum + b.tickets, 0),
      spent: active.reduce((sum, b) => sum + b.totalPrice, 0),
    }
  }, [bookings])

  async function confirmCancel() {
    if (!toCancel) return
    const updated = await cancelBooking(toCancel.id)
    setBookings((current) => current.map((b) => (b.id === updated.id ? updated : b)))
    setToCancel(null)
    toast(`Booking for ${updated.event.name} cancelled. ${updated.tickets} seat(s) released.`)
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="hero-text heading-4 sm:heading-3">My bookings</h1>
        <p className="body-3 text-muted">Your tickets, past and upcoming. You can cancel any confirmed booking before the event starts.</p>
      </header>

      {bookings && bookings.length > 0 && (
        <dl className="grid grid-cols-3 gap-3">
          {[
            { label: 'Upcoming', value: String(stats.upcoming), Icon: CalendarCheckIcon },
            { label: 'Active tickets', value: String(stats.tickets), Icon: TicketIcon },
            { label: 'Total spent', value: formatAmount(stats.spent), Icon: CurrencyInrIcon },
          ].map(({ label, value, Icon }) => (
            <div key={label} className="card flex items-center gap-3 p-4">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-500/10 text-accent sm:flex" aria-hidden="true">
                <Icon className="h-5 w-5" weight="bold" />
              </span>
              <div className="min-w-0">
                <dt className="caption-4 uppercase tracking-wide text-muted">{label}</dt>
                <dd className="mt-1 truncate font-mono heading-6 text-fg sm:heading-5">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      )}

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading || !bookings ? (
        <div className="space-y-3" role="status" aria-label="Loading">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card h-24 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState icon={<TicketIcon />} title="No bookings yet">
          <p>
            When you book tickets they will appear here.{' '}
            <Link to="/events" className="body-4 text-accent hover:underline">
              Browse events
            </Link>
          </p>
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCancel={setToCancel} />
          ))}
        </div>
      )}

      {toCancel && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`Your ${toCancel.tickets} ticket(s) for ${toCancel.event.name} will be released. This cannot be undone.`}
          confirmLabel="Yes, cancel booking"
          cancelLabel="Keep booking"
          onConfirm={confirmCancel}
          onClose={() => setToCancel(null)}
        />
      )}
    </div>
  )
}
