import { Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { NotFoundError } from '../../errors/AppError';
import { authenticate, type AuthUser } from '../../middleware/auth';
import { BookingService } from './booking.service';

const bookingIdSchema = z.object({ id: z.uuid() });

/** Routes under /api/bookings. All require login. */
export function bookingRouter(db: PrismaClient): Router {
  const service = new BookingService(db);
  const router = Router();

  router.use(authenticate(db));

  router.get('/me', async (_req, res) => {
    const user = res.locals.user as AuthUser;
    res.json(await service.listForUser(user.id));
  });

  router.post('/:id/cancel', async (req, res) => {
    const params = bookingIdSchema.safeParse(req.params);
    if (!params.success) throw new NotFoundError('Booking not found');
    const user = res.locals.user as AuthUser;
    res.json(await service.cancel(user.id, params.data.id));
  });

  return router;
}
