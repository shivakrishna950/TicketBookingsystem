/** Shapes returned by the Eventra API. */

export type Role = 'USER' | 'ADMIN'
export type Category = 'CONCERT' | 'CONFERENCE' | 'SPORTS' | 'THEATRE'
export type BookingStatus = 'CONFIRMED' | 'CANCELLED'

export const CATEGORIES: Category[] = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE']

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface AuthResponse {
  user: User
  token: string
}

export interface EventItem {
  id: string
  code: string
  name: string
  venue: string
  category: Category
  startsAt: string
  price: number
  seatsAvailable: number
  description: string | null
  /** Relative, versioned URL of the event picture, or null. */
  imageUrl: string | null
}

export interface Booking {
  id: string
  tickets: number
  totalPrice: number
  status: BookingStatus
  bookedAt: string
  cancelledAt: string | null
  event: Pick<EventItem, 'id' | 'code' | 'name' | 'venue' | 'category' | 'startsAt' | 'price' | 'imageUrl'>
}

export interface EventFilters {
  q?: string
  category?: Category | ''
  from?: string
  to?: string
  minPrice?: string
  maxPrice?: string
}

export type EventInput = Omit<EventItem, 'id' | 'description' | 'imageUrl'> & { description?: string }
