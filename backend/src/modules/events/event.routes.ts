import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { validId } from '../../middleware/validId';
import { createEventSchema, searchEventsSchema, updateEventSchema } from './event.schemas';
import { EventService } from './event.service';
import { BookingService } from '../bookings/booking.service';
import { addSeatsSchema, bookTicketsSchema } from '../bookings/booking.schemas';
import type { AuthUser } from '../../middleware/auth';

/** Routes under /api/events. Every route requires login; changes require the ADMIN role. */
export function eventRouter(db: PrismaClient): Router {
  const service = new EventService(db);
  const bookings = new BookingService(db);
  const adminOnly = requireRole('ADMIN');
  const validEventId = validId('Event');
  const router = Router();

  router.use(authenticate(db));

  router.get('/', async (_req, res) => {
    res.json(await service.listUpcoming());
  });

  // Declared before "/:id" so "search" is not treated as an id.
  router.get('/search', validate(searchEventsSchema, 'query'), async (_req, res) => {
    res.json(await service.search(res.locals.query));
  });

  router.post('/', adminOnly, validate(createEventSchema), async (_req, res) => {
    res.status(201).json(await service.create(res.locals.body));
  });

  router.get('/:id', validEventId, async (_req, res) => {
    res.json(await service.getById(res.locals.params.id));
  });

  router.put('/:id', adminOnly, validEventId, validate(updateEventSchema), async (_req, res) => {
    res.json(await service.update(res.locals.params.id, res.locals.body));
  });

  router.delete('/:id', adminOnly, validEventId, async (_req, res) => {
    await service.delete(res.locals.params.id);
    res.status(204).end();
  });

  router.post('/:id/book', validEventId, validate(bookTicketsSchema), async (_req, res) => {
    const user = res.locals.user as AuthUser;
    res.status(201).json(await bookings.book(user.id, res.locals.params.id, res.locals.body.tickets));
  });

  router.post('/:id/add-seats', adminOnly, validEventId, validate(addSeatsSchema), async (_req, res) => {
    res.json(await service.addSeats(res.locals.params.id, res.locals.body.seats));
  });

  return router;
}
