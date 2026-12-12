import { useCallback, useEffect, useState } from 'react'
import type { EventFilters, EventItem } from '../types'
import { deleteEvent, searchEvents } from '../api/events'
import { useAuth } from '../context/AuthContext'
import EventCard from '../components/EventCard'
import SearchFilters from '../components/SearchFilters'
import BookTicketsDialog from '../components/BookTicketsDialog'
import EventFormDialog from '../components/EventFormDialog'
import AddSeatsDialog from '../components/AddSeatsDialog'
import ConfirmDialog from '../components/ConfirmDialog'
import { EmptyState, ErrorState, LoadingGrid } from '../components/StateViews'
import { useToast } from '../components/Toast'

/** Which dialog is open, and for which event. */
type DialogState =
  | { kind: 'book'; event: EventItem }
  | { kind: 'create' }
  | { kind: 'edit'; event: EventItem }
  | { kind: 'seats'; event: EventItem }
  | { kind: 'delete'; event: EventItem }
  | null

/** Dashboard: upcoming events with search, booking and admin management. */
export default function EventsPage() {
  const { user, isAdmin } = useAuth()
  const toast = useToast()
  const [filters, setFilters] = useState<EventFilters>({})
  const [events, setEvents] = useState<EventItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dialog, setDialog] = useState<DialogState>(null)

  const load = useCallback(async () => {
    setError(null)
    setEvents(null)
    try {
      setEvents(await searchEvents(filters))
    } catch (err) {
      setError((err as Error).message)
    }
  }, [filters])

  useEffect(() => {
    load()
  }, [load])

  const close = () => setDialog(null)
  const replaceEvent = (updated: EventItem) => setEvents((list) => list?.map((e) => (e.id === updated.id ? updated : e)) ?? null)
  const hasFilters = Object.keys(filters).length > 0

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600/40 via-fuchsia-700/30 to-accent-500/30 p-6 ring-1 ring-white/10 sm:p-10">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-brand-400">Hi {user?.name?.split(' ')[0]} 👋</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Discover upcoming events</h1>
            <p className="max-w-xl text-slate-300">Concerts, conferences, sports and theatre near you. Pick your seats in seconds.</p>
          </div>
          {isAdmin && (
            <button type="button" className="btn-primary self-start sm:self-auto" onClick={() => setDialog({ kind: 'create' })}>
              + New event
            </button>
          )}
        </div>
      </section>

      <SearchFilters onSearch={setFilters} />

      {events && (
        <p className="text-sm text-slate-400" aria-live="polite">
          {events.length} {events.length === 1 ? 'event' : 'events'} {hasFilters ? 'match your filters' : 'coming up'}
        </p>
      )}

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : events === null ? (
        <LoadingGrid />
      ) : events.length === 0 ? (
        <EmptyState icon="🔭" title={hasFilters ? 'No events match your search' : 'No upcoming events yet'}>
          {hasFilters ? 'Try widening the dates or price range.' : isAdmin ? 'Create the first one with “New event”.' : 'Check back soon!'}
        </EmptyState>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isAdmin={isAdmin}
              onBook={(e) => setDialog({ kind: 'book', event: e })}
              onEdit={(e) => setDialog({ kind: 'edit', event: e })}
              onAddSeats={(e) => setDialog({ kind: 'seats', event: e })}
              onDelete={(e) => setDialog({ kind: 'delete', event: e })}
            />
          ))}
        </div>
      )}

      {dialog?.kind === 'book' && (
        <BookTicketsDialog
          event={dialog.event}
          onClose={close}
          onBooked={(booking) => {
            replaceEvent({ ...dialog.event, seatsAvailable: dialog.event.seatsAvailable - booking.tickets })
            close()
            toast(`Booked ${booking.tickets} ticket(s) for ${booking.event.name}.`)
          }}
        />
      )}
      {dialog?.kind === 'create' && (
        <EventFormDialog
          onClose={close}
          onSaved={(event) => {
            close()
            toast(`Event “${event.name}” created.`)
            load()
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <EventFormDialog
          event={dialog.event}
          onClose={close}
          onSaved={(event) => {
            close()
            toast(`Event “${event.name}” updated.`)
            load()
          }}
        />
      )}
      {dialog?.kind === 'seats' && (
        <AddSeatsDialog
          event={dialog.event}
          onClose={close}
          onSaved={(event) => {
            replaceEvent(event)
            close()
            toast(`${event.name} now has ${event.seatsAvailable} seats available.`)
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this event?"
          message={`“${dialog.event.name}” (${dialog.event.code}) will be removed permanently. Events with confirmed bookings cannot be deleted.`}
          confirmLabel="Delete event"
          onConfirm={async () => {
            await deleteEvent(dialog.event.id)
            setEvents((list) => list?.filter((e) => e.id !== dialog.event.id) ?? null)
            close()
            toast('Event deleted.')
          }}
          onClose={close}
        />
      )}
    </div>
  )
}
