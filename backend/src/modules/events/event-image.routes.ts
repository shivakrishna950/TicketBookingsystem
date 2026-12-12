import { Router, type RequestHandler } from 'express';
import { requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { validId } from '../../middleware/validId';
import { uploadImageSchema } from './event-image';
import type { EventService } from './event.service';

/**
 * Event pictures, mounted under /api/events:
 *   GET    /:id/image  public, so <img src> works without a token; cached forever (URLs are versioned)
 *   PUT    /:id/image  admin only, body { image: "data:image/png;base64,..." }
 *   DELETE /:id/image  admin only
 */
export function eventImageRouter(events: EventService, requireAuth: RequestHandler): Router {
  const router = Router();
  const adminOnly = [requireAuth, requireRole('ADMIN')];
  const validEventId = validId('Event');

  router.get('/:id/image', validEventId, async (_req, res) => {
    const image = await events.getImage(res.locals.params.id);
    res
      .set({
        'Content-Type': image.type,
        'Cache-Control': 'public, max-age=31536000, immutable',
        // Allow the picture to be shown when the frontend is served from another origin.
        'Cross-Origin-Resource-Policy': 'cross-origin',
      })
      .send(image.data);
  });

  router.put('/:id/image', ...adminOnly, validEventId, validate(uploadImageSchema), async (_req, res) => {
    res.json(await events.setImage(res.locals.params.id, res.locals.body.image));
  });

  router.delete('/:id/image', ...adminOnly, validEventId, async (_req, res) => {
    res.json(await events.removeImage(res.locals.params.id));
  });

  return router;
}
