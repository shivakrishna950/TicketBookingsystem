import { Router, type RequestHandler } from 'express';
import { requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { validId } from '../../middleware/validId';
import { addSeatsSchema, createEventSchema, searchEventsSchema, updateEventSchema } from './event.schemas';
import type { EventService } from './event.service';

/** Routes under /api/events. Every route requires login; changes require the ADMIN role. */
export function eventRouter(events: EventService, requireAuth: RequestHandler): Router {
  const adminOnly = requireRole('ADMIN');
  const validEventId = validId('Event');
  const router = Router();

  router.use(requireAuth);

  router.get('/', async (_req, res) => {
    res.json(await events.listUpcoming());
  });

  // Declared before "/:id" so "search" is not treated as an id.
  router.get('/search', validate(searchEventsSchema, 'query'), async (_req, res) => {
    res.json(await events.search(res.locals.query));
  });

  router.post('/', adminOnly, validate(createEventSchema), async (_req, res) => {
    res.status(201).json(await events.create(res.locals.body));
  });

  router.get('/:id', validEventId, async (_req, res) => {
    res.json(await events.getById(res.locals.params.id));
  });

  router.put('/:id', adminOnly, validEventId, validate(updateEventSchema), async (_req, res) => {
    res.json(await events.update(res.locals.params.id, res.locals.body));
  });

  router.delete('/:id', adminOnly, validEventId, async (_req, res) => {
    await events.delete(res.locals.params.id);
    res.status(204).end();
  });

  router.post('/:id/add-seats', adminOnly, validEventId, validate(addSeatsSchema), async (_req, res) => {
    res.json(await events.addSeats(res.locals.params.id, res.locals.body.seats));
  });

  return router;
}
