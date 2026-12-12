import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, IndianRupee, Ticket } from 'lucide-react'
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
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">My bookings</h1>
        <p className="text-muted">Your tickets, past and upcoming. You can cancel any confirmed booking before the event starts.</p>
      </header>

      {bookings && bookings.length > 0 && (
        <dl className="grid grid-cols-3 gap-3">
          {[
            { label: 'Upcoming', value: String(stats.upcoming), Icon: CalendarCheck, tint: 'from-brand-500 to-fuchsia-500' },
            { label: 'Active tickets', value: String(stats.tickets), Icon: Ticket, tint: 'from-sky-500 to-cyan-500' },
            { label: 'Total spent', value: formatAmount(stats.spent), Icon: IndianRupee, tint: 'from-emerald-500 to-teal-500' },
          ].map(({ label, value, Icon, tint }) => (
            <div key={label} className="card flex items-center gap-3 p-4">
              <span className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md sm:flex ${tint}`} aria-hidden="true">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
                <dd className="mt-0.5 truncate text-xl font-bold text-fg sm:text-2xl">{value}</dd>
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
        <EmptyState icon="🎫" title="No bookings yet">
          <p>
            When you book tickets they will appear here.{' '}
            <Link to="/" className="font-medium text-brand-600 dark:text-brand-400 hover:underline">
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
