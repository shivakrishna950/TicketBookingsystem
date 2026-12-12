import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { createContainer, type Container } from './container';
import { prisma } from './lib/prisma';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { bookingRouter } from './modules/bookings/booking.routes';
import { eventRouter } from './modules/events/event.routes';

/**
 * Builds the Express application. Kept separate from server.ts so tests can use it without
 * listening on a port. Dependencies come from the container (defaults to the real database).
 */
export function createApp(container: Container = createContainer(prisma)) {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigins }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRouter(container.authService));
  // Booking routes are mounted first: "/api/events/:id/book" belongs to the bookings module.
  app.use('/api', bookingRouter(container.bookingService, container.requireAuth));
  app.use('/api/events', eventRouter(container.eventService, container.requireAuth));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
