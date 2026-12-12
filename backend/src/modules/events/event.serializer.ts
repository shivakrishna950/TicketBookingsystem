import type { Event } from '@prisma/client';

/** An event row as loaded by the app: picture bytes are never part of it. */
export type EventRecord = Omit<Event, 'imageData'>;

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
  /** Public, versioned URL of the event's picture, or null if it has none. */
  imageUrl: string | null;
}

/** Relative URL of an event's picture; the version changes on every upload so it can be cached forever. */
export function imageUrlFor(event: Pick<EventRecord, 'id' | 'imageUpdatedAt'>): string | null {
  return event.imageUpdatedAt ? `/api/events/${event.id}/image?v=${event.imageUpdatedAt.getTime()}` : null;
}

export function toEventDto(event: EventRecord): EventDto {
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
    imageUrl: imageUrlFor(event),
  };
}
