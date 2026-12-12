import type { Booking } from '@prisma/client';
import { imageUrlFor, type EventRecord } from '../events/event.serializer';

/** JSON shape of a booking, with a summary of its event so clients need no second request. */
export interface BookingDto {
  id: string;
  tickets: number;
  totalPrice: number;
  status: Booking['status'];
  bookedAt: string;
  cancelledAt: string | null;
  event: {
    id: string;
    code: string;
    name: string;
    venue: string;
    category: EventRecord['category'];
    startsAt: string;
    price: number;
    imageUrl: string | null;
  };
}

export function toBookingDto(booking: Booking & { event: EventRecord }): BookingDto {
  const { event } = booking;
  return {
    id: booking.id,
    tickets: booking.tickets,
    totalPrice: booking.totalPrice.toNumber(),
    status: booking.status,
    bookedAt: booking.bookedAt.toISOString(),
    cancelledAt: booking.cancelledAt?.toISOString() ?? null,
    event: {
      id: event.id,
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      startsAt: event.startsAt.toISOString(),
      price: event.price.toNumber(),
      imageUrl: imageUrlFor(event),
    },
  };
}
