import type { Booking } from '../types'
import { apiRequest } from './client'

export const bookTickets = (eventId: string, tickets: number) =>
  apiRequest<Booking>(`/api/events/${eventId}/book`, { method: 'POST', body: { tickets } })

export const listMyBookings = () => apiRequest<Booking[]>('/api/bookings/me')

export const cancelBooking = (bookingId: string) =>
  apiRequest<Booking>(`/api/bookings/${bookingId}/cancel`, { method: 'POST' })
