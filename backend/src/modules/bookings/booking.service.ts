import type { Prisma } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../errors/AppError';
import { toBookingDto, type BookingDto } from './booking.serializer';

/** Business logic for booking tickets. */
export class BookingService {
  constructor(private readonly db: Db) {}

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

  /** All bookings of one user, newest first. */
  async listForUser(userId: string): Promise<BookingDto[]> {
    const bookings = await this.db.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
    return bookings.map(toBookingDto);
  }

  /**
   * Cancels a booking and returns its tickets to the event.
   * The booking row is locked so two simultaneous cancellations cannot both restore seats.
   */
  async cancel(userId: string, bookingId: string): Promise<BookingDto> {
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Booking" WHERE id = ${bookingId} FOR UPDATE`;
      const booking = await tx.booking.findUnique({ where: { id: bookingId }, include: { event: true } });

      if (!booking) throw new NotFoundError('Booking not found');
      if (booking.userId !== userId) throw new ForbiddenError('You can only cancel your own bookings');
      if (booking.status === 'CANCELLED') throw new ConflictError('This booking has already been cancelled');
      if (booking.event.startsAt <= new Date()) {
        throw new ValidationError('This event has already started, so the booking can no longer be cancelled');
      }

      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });
      const cancelled = await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED', cancelledAt: new Date() },
        include: { event: true },
      });
      return toBookingDto(cancelled);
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
