import type { EventFilters, EventInput, EventItem } from '../types'
import { apiRequest } from './client'

/** Builds the search query string, skipping empty filters. Dates are sent as whole local days. */
export function toSearchParams(filters: EventFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.q?.trim()) params.set('q', filters.q.trim())
  if (filters.category) params.set('category', filters.category)
  if (filters.from) params.set('from', new Date(`${filters.from}T00:00:00`).toISOString())
  if (filters.to) params.set('to', new Date(`${filters.to}T23:59:59.999`).toISOString())
  if (filters.minPrice !== undefined && filters.minPrice !== '') params.set('minPrice', filters.minPrice)
  if (filters.maxPrice !== undefined && filters.maxPrice !== '') params.set('maxPrice', filters.maxPrice)
  return params
}

export const listEvents = () => apiRequest<EventItem[]>('/api/events')

export function searchEvents(filters: EventFilters) {
  const query = toSearchParams(filters).toString()
  return query ? apiRequest<EventItem[]>(`/api/events/search?${query}`) : listEvents()
}

export const createEvent = (input: EventInput) => apiRequest<EventItem>('/api/events', { method: 'POST', body: input })

export const updateEvent = (id: string, input: Partial<Omit<EventInput, 'seatsAvailable'>>) =>
  apiRequest<EventItem>(`/api/events/${id}`, { method: 'PUT', body: input })

export const deleteEvent = (id: string) => apiRequest<void>(`/api/events/${id}`, { method: 'DELETE' })

export const addSeats = (id: string, seats: number) =>
  apiRequest<EventItem>(`/api/events/${id}/add-seats`, { method: 'POST', body: { seats } })

/** Uploads a picture (data URL from prepareImage) and returns the updated event. */
export const uploadEventImage = (id: string, image: string) =>
  apiRequest<EventItem>(`/api/events/${id}/image`, { method: 'PUT', body: { image } })

export const removeEventImage = (id: string) => apiRequest<EventItem>(`/api/events/${id}/image`, { method: 'DELETE' })
