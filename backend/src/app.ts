import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { prisma } from './lib/prisma';
import { authRouter } from './modules/auth/auth.routes';
import { eventRouter } from './modules/events/event.routes';
import { bookingRouter } from './modules/bookings/booking.routes';

/** Builds the Express application. Kept separate from server.ts so tests can use it without listening on a port. */
export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigins }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRouter(prisma));
  app.use('/api/events', eventRouter(prisma));
  app.use('/api/bookings', bookingRouter(prisma));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
