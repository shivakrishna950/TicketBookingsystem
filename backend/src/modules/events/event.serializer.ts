import type { Event } from '@prisma/client';

/** JSON shape of an event returned by the API. Decimal prices become plain numbers. */
export interface EventDto {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: Event['category'];
  startsAt: string;
  price: number;
  seatsAvailable: number;
  description: string | null;
}

export function toEventDto(event: Event): EventDto {
  return {
    id: event.id,
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startsAt: event.startsAt.toISOString(),
    price: event.price.toNumber(),
    seatsAvailable: event.seatsAvailable,
    description: event.description,
  };
}
