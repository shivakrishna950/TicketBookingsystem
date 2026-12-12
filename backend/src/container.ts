import type { RequestHandler } from 'express';
import type { PrismaClient } from '@prisma/client';
import { authenticate } from './middleware/auth';
import { AuthService } from './modules/auth/auth.service';
import { BookingService } from './modules/bookings/booking.service';
import { EventService } from './modules/events/event.service';

/** Everything the HTTP layer depends on. */
export interface Container {
  requireAuth: RequestHandler;
  authService: AuthService;
  eventService: EventService;
  bookingService: BookingService;
}

/**
 * Composition root: the only place where concrete dependencies are created and wired together.
 * Routers receive what they need instead of constructing it (dependency inversion), so they
 * stay thin and any service can be replaced, e.g. with a fake in a unit test.
 */
export function createContainer(db: PrismaClient): Container {
  return {
    requireAuth: authenticate(db),
    authService: new AuthService(db),
    eventService: new EventService(db),
    bookingService: new BookingService(db),
  };
}
