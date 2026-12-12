import { Router, type RequestHandler } from 'express';
import { currentUser } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { validId } from '../../middleware/validId';
import { bookTicketsSchema } from './booking.schemas';
import type { BookingService } from './booking.service';

/**
 * All booking endpoints, mounted under /api:
 *   POST /events/:id/book, GET /bookings/me, POST /bookings/:id/cancel.
 * Authentication is applied per route so unknown /api paths still return 404.
 */
export function bookingRouter(bookings: BookingService, requireAuth: RequestHandler): Router {
  const router = Router();

  router.post('/events/:id/book', requireAuth, validId('Event'), validate(bookTicketsSchema), async (_req, res) => {
    const booking = await bookings.book(currentUser(res).id, res.locals.params.id, res.locals.body.tickets);
    res.status(201).json(booking);
  });

  router.get('/bookings/me', requireAuth, async (_req, res) => {
    res.json(await bookings.listForUser(currentUser(res).id));
  });

  router.post('/bookings/:id/cancel', requireAuth, validId('Booking'), async (_req, res) => {
    res.json(await bookings.cancel(currentUser(res).id, res.locals.params.id));
  });

  return router;
}
