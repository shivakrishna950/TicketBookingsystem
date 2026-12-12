import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { validId } from '../../middleware/validId';
import { authenticate, type AuthUser } from '../../middleware/auth';
import { BookingService } from './booking.service';

/** Routes under /api/bookings. All require login. */
export function bookingRouter(db: PrismaClient): Router {
  const service = new BookingService(db);
  const router = Router();

  router.use(authenticate(db));

  router.get('/me', async (_req, res) => {
    const user = res.locals.user as AuthUser;
    res.json(await service.listForUser(user.id));
  });

  router.post('/:id/cancel', validId('Booking'), async (_req, res) => {
    const user = res.locals.user as AuthUser;
    res.json(await service.cancel(user.id, res.locals.params.id));
  });

  return router;
}
