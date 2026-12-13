import type { RequestHandler } from 'express';
import type { Db } from './lib/prisma';
import { env } from './config/env';
import { authenticate } from './middleware/auth';
import { loginRateLimit, type LoginLimiter } from './middleware/loginRateLimit';
import { AuthService } from './modules/auth/auth.service';
import { BookingService } from './modules/bookings/booking.service';
import { EventService } from './modules/events/event.service';

/** Everything the HTTP layer depends on. */
export interface Container {
  requireAuth: RequestHandler;
  loginLimiter: LoginLimiter;
  authService: AuthService;
  eventService: EventService;
  bookingService: BookingService;
}

/**
 * Composition root: the only place where concrete dependencies are created and wired together.
 * Routers receive what they need instead of constructing it (dependency inversion), so they
 * stay thin and any service can be replaced, e.g. with a fake in a unit test.
 */
export interface ContainerOptions {
  loginMaxAttempts?: number;
  loginWindowMs?: number;
}

export function createContainer(db: Db, options: ContainerOptions = {}): Container {
  return {
    requireAuth: authenticate(db),
    loginLimiter: loginRateLimit({
      maxAttempts: options.loginMaxAttempts ?? env.loginMaxAttempts,
      windowMs: options.loginWindowMs ?? env.loginWindowMinutes * 60_000,
    }),
    authService: new AuthService(db),
    eventService: new EventService(db),
    bookingService: new BookingService(db),
  };
}
