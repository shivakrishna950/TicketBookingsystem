import { useCallback, useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import type { EventFilters, EventItem } from '../types'
import { deleteEvent, searchEvents } from '../api/events'
import { useAuth } from '../context/auth-context'
import EventCard from '../components/EventCard'
import Tilt from '../components/Tilt'
import SearchFilters from '../components/SearchFilters'
import BookTicketsDialog from '../components/BookTicketsDialog'
import EventFormDialog from '../components/EventFormDialog'
import AddSeatsDialog from '../components/AddSeatsDialog'
import ConfirmDialog from '../components/ConfirmDialog'
import { EmptyState, ErrorState, LoadingGrid } from '../components/StateViews'
import { useToast } from '../hooks/useToast'
import { useAsyncData } from '../hooks/useAsyncData'

/** Which dialog is open, and for which event. */
type DialogState = { kind: 'book'; event: EventItem } | { kind: 'create' } | { kind: 'edit'; event: EventItem } | { kind: 'seats'; event: EventItem } | { kind: 'delete'; event: EventItem } | null

/** Dashboard: upcoming events with search, booking and admin management. */
export default function EventsPage() {
  const { user, isAdmin } = useAuth()
  const toast = useToast()
  const [filters, setFilters] = useState<EventFilters>({})
  const [dialog, setDialog] = useState<DialogState>(null)
  const loadEvents = useCallback(() => searchEvents(filters), [filters])
  const { data: events, error, loading, reload, setData: setEvents } = useAsyncData(loadEvents)

  const close = () => setDialog(null)
  const replaceEvent = (updated: EventItem) => setEvents((list) => list.map((e) => (e.id === updated.id ? updated : e)))
  const hasFilters = Object.keys(filters).length > 0

  return (
    <div className="space-y-8">
      <Tilt max={3} className="rounded-3xl">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-fuchsia-600 to-accent-500 p-6 text-white shadow-xl shadow-brand-500/20 sm:p-10">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/15 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-accent-400/30 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Hi {user?.name?.split(' ')[0]}, welcome back
              </p>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">Discover upcoming events</h1>
              <p className="max-w-xl text-white/85">Concerts, conferences, sports and theatre near you. Pick your seats in seconds.</p>
            </div>
            {isAdmin && (
              <button type="button" className="btn self-start bg-white text-brand-700 shadow-lg hover:bg-white/90 sm:self-auto" onClick={() => setDialog({ kind: 'create' })}>
                <Plus className="h-4 w-4" aria-hidden="true" /> New event
              </button>
            )}
          </div>
        </section>
      </Tilt>

      <SearchFilters onSearch={setFilters} />

      {!loading && events && (
        <p className="text-sm text-muted" aria-live="polite">
          {events.length} {events.length === 1 ? 'event' : 'events'} {hasFilters ? 'match your filters' : 'coming up'}
        </p>
      )}

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading || !events ? (
        <LoadingGrid />
      ) : events.length === 0 ? (
        <EmptyState icon="🔭" title={hasFilters ? 'No events match your search' : 'No upcoming events yet'}>
          {hasFilters ? 'Try widening the dates or price range.' : isAdmin ? 'Create the first one with “New event”.' : 'Check back soon!'}
        </EmptyState>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Tilt key={event.id} className="h-full rounded-2xl">
              <EventCard
                event={event}
                isAdmin={isAdmin}
                onBook={(e) => setDialog({ kind: 'book', event: e })}
                onEdit={(e) => setDialog({ kind: 'edit', event: e })}
                onAddSeats={(e) => setDialog({ kind: 'seats', event: e })}
                onDelete={(e) => setDialog({ kind: 'delete', event: e })}
              />
            </Tilt>
          ))}
        </div>
      )}

      {dialog?.kind === 'book' && (
        <BookTicketsDialog
          event={dialog.event}
          onClose={close}
          onBooked={(booking) => {
            replaceEvent({
              ...dialog.event,
              seatsAvailable: dialog.event.seatsAvailable - booking.tickets,
            })
            close()
            toast(`Booked ${booking.tickets} ticket(s) for ${booking.event.name}.`)
          }}
        />
      )}
      {dialog?.kind === 'create' && (
        <EventFormDialog
          onClose={close}
          onSaved={(event, warning) => {
            close()
            toast(warning ?? `Event “${event.name}” created.`, warning ? 'error' : 'success')
            reload()
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <EventFormDialog
          event={dialog.event}
          onClose={close}
          onSaved={(event, warning) => {
            close()
            toast(warning ?? `Event “${event.name}” updated.`, warning ? 'error' : 'success')
            reload()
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
            setEvents((list) => list.filter((e) => e.id !== dialog.event.id))
            close()
            toast('Event deleted.')
          }}
          onClose={close}
        />
      )}
    </div>
  )
}
