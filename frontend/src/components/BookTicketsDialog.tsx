import { useState, type FormEvent } from 'react'
import type { Booking, EventItem } from '../types'
import { bookTickets } from '../api/bookings'
import { formatDateTime, formatPrice } from '../lib/format'
import Modal from './Modal'

interface BookTicketsDialogProps {
  event: EventItem
  onClose: () => void
  onBooked: (booking: Booking) => void
}

/** Returns an error message for the entered ticket count, or null when it is valid. */
function validateTickets(value: string, seatsAvailable: number): string | null {
  const tickets = Number(value)
  if (value.trim() === '' || !Number.isInteger(tickets) || tickets < 1) return 'Enter a whole number of at least 1'
  if (tickets > seatsAvailable) return `Only ${seatsAvailable} seats are available`
  return null
}

/** Lets the user pick how many tickets to book, then books them. */
export default function BookTicketsDialog({ event, onClose, onBooked }: BookTicketsDialogProps) {
  const [value, setValue] = useState('1')
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const tickets = Number(value)
  const error = validateTickets(value, event.seatsAvailable)
  const step = (delta: number) => setValue(String((Number.isInteger(tickets) ? tickets : 1) + delta))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (error) return
    setSubmitting(true)
    setServerError(null)
    try {
      onBooked(await bookTickets(event.id, tickets))
    } catch (err) {
      setServerError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal title={`Book tickets · ${event.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div className="rounded-xl bg-subtle p-4 body-6 text-soft">
          <p>{formatDateTime(event.startsAt)}</p>
          <p>{event.venue}</p>
          <p className="mt-1 text-muted">
            {formatPrice(event.price)} per ticket · {event.seatsAvailable} seats left
          </p>
        </div>

        <div>
          <label htmlFor="tickets" className="label">
            Number of tickets
          </label>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-secondary h-10 w-10 p-0 button-lg" aria-label="Decrease tickets" disabled={!(tickets > 1)} onClick={() => step(-1)}>
              −
            </button>
            <input
              id="tickets"
              type="number"
              inputMode="numeric"
              min={1}
              max={event.seatsAvailable}
              step={1}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="input h-10 w-24 text-center font-mono"
              aria-invalid={error !== null}
              aria-describedby="tickets-error"
            />
            <button
              type="button"
              className="btn-secondary h-10 w-10 p-0 button-lg"
              aria-label="Increase tickets"
              disabled={!(tickets < event.seatsAvailable)}
              onClick={() => step(1)}
            >
              +
            </button>
          </div>
          <p id="tickets-error" className="mt-2 min-h-5 caption-4 text-rose-600 dark:text-rose-400">
            {error}
          </p>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-line p-4">
          <span className="body-5 text-muted">Total</span>
          <span className="font-mono heading-5 text-fg">{error ? '—' : formatPrice(event.price * tickets)}</span>
        </div>

        {serverError && (
          <p role="alert" className="rounded-xl bg-rose-500/10 p-3 body-6 text-rose-700 dark:text-rose-300">
            {serverError}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={error !== null || submitting}>
            {submitting ? 'Booking…' : 'Confirm booking'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
