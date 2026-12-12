import { bookingBlockReason, canCancelBooking, hasStarted, isSoldOut } from './eventRules'
import type { Booking, EventItem } from '../types'

const now = new Date('2027-01-10T12:00:00Z')
const event = (overrides: Partial<EventItem> = {}): EventItem => ({
  id: 'e1',
  code: 'E-1',
  name: 'Show',
  venue: 'Hall',
  category: 'CONCERT',
  startsAt: '2027-01-11T12:00:00Z',
  price: 100,
  seatsAvailable: 10,
  description: null,
  imageUrl: null,
  ...overrides,
})
const booking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 'b1',
  tickets: 2,
  totalPrice: 200,
  status: 'CONFIRMED',
  bookedAt: '2027-01-01T00:00:00Z',
  cancelledAt: null,
  event: event(),
  ...overrides,
})

describe('event rules', () => {
  it('detects events that have started', () => {
    expect(hasStarted(event({ startsAt: '2027-01-10T12:00:00Z' }), now)).toBe(true)
    expect(hasStarted(event({ startsAt: '2027-01-10T11:00:00Z' }), now)).toBe(true)
    expect(hasStarted(event(), now)).toBe(false)
  })

  it('detects sold-out events', () => {
    expect(isSoldOut(event({ seatsAvailable: 0 }))).toBe(true)
    expect(isSoldOut(event({ seatsAvailable: 1 }))).toBe(false)
  })

  it('explains why an event cannot be booked, or returns null', () => {
    expect(bookingBlockReason(event(), now)).toBeNull()
    expect(bookingBlockReason(event({ seatsAvailable: 0 }), now)).toBe('Sold out')
    expect(bookingBlockReason(event({ startsAt: '2027-01-09T00:00:00Z' }), now)).toBe('Event started')
  })

  it('only lets confirmed bookings for future events be cancelled', () => {
    expect(canCancelBooking(booking(), now)).toBe(true)
    expect(canCancelBooking(booking({ status: 'CANCELLED' }), now)).toBe(false)
    expect(canCancelBooking(booking({ event: event({ startsAt: '2027-01-01T00:00:00Z' }) }), now)).toBe(false)
  })
})
