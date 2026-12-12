import type { Prisma, PrismaClient } from '@prisma/client';
import { NotFoundError, ValidationError } from '../../errors/AppError';
import { toBookingDto, type BookingDto } from './booking.serializer';

/** Business logic for booking tickets. */
export class BookingService {
  constructor(private readonly db: PrismaClient) {}

  /**
   * Books tickets for an event inside one transaction.
   * The event row is locked (SELECT ... FOR UPDATE) so that concurrent bookings are serialised
   * and seats can never go below zero.
   */
  async book(userId: string, eventId: string, tickets: number): Promise<BookingDto> {
    return this.db.$transaction(async (tx) => {
      const event = await lockEvent(tx, eventId);

      if (event.startsAt <= new Date()) {
        throw new ValidationError('This event has already started and can no longer be booked');
      }
      if (event.seatsAvailable === 0) throw new ValidationError('This event is sold out');
      if (tickets > event.seatsAvailable) {
        throw new ValidationError(`Only ${event.seatsAvailable} seats are available for this event`);
      }

      await tx.event.update({ where: { id: eventId }, data: { seatsAvailable: { decrement: tickets } } });
      const booking = await tx.booking.create({
        data: { userId, eventId, tickets, totalPrice: event.price.mul(tickets) },
        include: { event: true },
      });
      return toBookingDto(booking);
    });
  }
}

/** Loads an event and holds a row lock on it until the surrounding transaction ends. */
export async function lockEvent(tx: Prisma.TransactionClient, eventId: string) {
  await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${eventId} FOR UPDATE`;
  const event = await tx.event.findUnique({ where: { id: eventId } });
  if (!event) throw new NotFoundError('Event not found');
  return event;
}
