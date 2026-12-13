import { useCallback, useState } from 'react'
import { MagnifyingGlassIcon, PlusIcon, CalendarXIcon } from '@phosphor-icons/react'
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
      <Tilt max={3} className="rounded-2xl">
        <section className="card flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-10">
          <div className="space-y-3">
            <p className="eyebrow">Hi {user?.name?.split(' ')[0]}, welcome back</p>
            <h1 className="hero-text heading-4 max-w-[680px] sm:heading-2">Discover upcoming events</h1>
            <p className="title-2 max-w-[680px] text-muted">Concerts, conferences, sports and theatre near you. Pick your seats in seconds.</p>
          </div>
          {isAdmin && (
            <button type="button" className="btn-primary self-start sm:self-auto" onClick={() => setDialog({ kind: 'create' })}>
              <PlusIcon className="h-4 w-4" weight="bold" aria-hidden="true" /> New event
            </button>
          )}
        </section>
      </Tilt>

      <SearchFilters onSearch={setFilters} />

      {!loading && events && (
        <p className="body-6 text-muted" aria-live="polite">
          {events.length} {events.length === 1 ? 'event' : 'events'} {hasFilters ? 'match your filters' : 'coming up'}
        </p>
      )}

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading || !events ? (
        <LoadingGrid />
      ) : events.length === 0 ? (
        <EmptyState icon={hasFilters ? <MagnifyingGlassIcon /> : <CalendarXIcon />} title={hasFilters ? 'No events match your search' : 'No upcoming events yet'}>
          {hasFilters ? 'Try widening the dates or price range, or clear the filters.' : isAdmin ? 'Create the first one with “New event”.' : 'New events are added often. Check back soon.' }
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
