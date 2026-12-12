import type { Booking, EventItem } from '../types'

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString()

export function makeEvent(overrides: Partial<EventItem> = {}): EventItem {
  return {
    id: 'evt-1',
    code: 'CONC-001',
    name: 'Indie Nights Live',
    venue: 'Phoenix Arena',
    category: 'CONCERT',
    startsAt: inDays(5),
    price: 500,
    seatsAvailable: 20,
    description: 'Live bands',
    imageUrl: null,
    ...overrides,
  }
}

export function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'bk-1',
    tickets: 2,
    totalPrice: 1000,
    status: 'CONFIRMED',
    bookedAt: inDays(-1),
    cancelledAt: null,
    event: makeEvent(),
    ...overrides,
  }
}

export { inDays }
