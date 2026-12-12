import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Booking } from '../types'
import { cancelBooking, listMyBookings } from '../api/bookings'
import { canCancelBooking } from '../lib/eventRules'
import { formatAmount } from '../lib/format'
import BookingCard from '../components/BookingCard'
import ConfirmDialog from '../components/ConfirmDialog'
import { EmptyState, ErrorState } from '../components/StateViews'
import { useToast } from '../components/Toast'

export default function MyBookingsPage() {
  const toast = useToast()
  const [bookings, setBookings] = useState<Booking[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [toCancel, setToCancel] = useState<Booking | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      setBookings(await listMyBookings())
    } catch (err) {
      setError((err as Error).message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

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
    setBookings((current) => current?.map((b) => (b.id === updated.id ? updated : b)) ?? null)
    setToCancel(null)
    toast(`Booking for ${updated.event.name} cancelled. ${updated.tickets} seat(s) released.`)
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-white">My bookings</h1>
        <p className="text-slate-400">Your tickets, past and upcoming. You can cancel any confirmed booking before the event starts.</p>
      </header>

      {bookings && bookings.length > 0 && (
        <dl className="grid grid-cols-3 gap-3">
          {[
            ['Upcoming', String(stats.upcoming)],
            ['Active tickets', String(stats.tickets)],
            ['Total spent', formatAmount(stats.spent)],
          ].map(([label, value]) => (
            <div key={label} className="card p-4">
              <dt className="text-xs uppercase tracking-wide text-slate-400">{label}</dt>
              <dd className="mt-1 text-xl font-bold text-white sm:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : bookings === null ? (
        <div className="space-y-3" role="status" aria-label="Loading">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card h-24 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState icon="🎫" title="No bookings yet">
          <p>
            When you book tickets they will appear here.{' '}
            <Link to="/" className="font-medium text-brand-400 hover:underline">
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
