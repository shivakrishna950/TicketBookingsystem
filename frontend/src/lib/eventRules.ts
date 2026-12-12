import type { Booking, EventItem } from '../types'

type Startable = Pick<EventItem, 'startsAt'>

/** True once the event's start time has been reached. Mirrors the backend rule. */
export function hasStarted(event: Startable, now: Date = new Date()): boolean {
  return new Date(event.startsAt).getTime() <= now.getTime()
}

export function isSoldOut(event: Pick<EventItem, 'seatsAvailable'>): boolean {
  return event.seatsAvailable <= 0
}

/** Why the Book button is disabled, or null when the event can be booked. */
export function bookingBlockReason(event: EventItem, now: Date = new Date()): string | null {
  if (hasStarted(event, now)) return 'Event started'
  if (isSoldOut(event)) return 'Sold out'
  return null
}

/** A booking can be cancelled while it is confirmed and its event has not started. */
export function canCancelBooking(booking: Booking, now: Date = new Date()): boolean {
  return booking.status === 'CONFIRMED' && !hasStarted(booking.event, now)
}
