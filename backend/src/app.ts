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
import { eventImageRouter } from './modules/events/event-image.routes';

/**
 * Builds the Express application. Kept separate from server.ts so tests can use it without
 * listening on a port. Dependencies come from the container (defaults to the real database).
 */
export function createApp(container: Container = createContainer(prisma)) {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigins }));
  // Large enough for a 2 MB picture encoded as base64; the image module enforces the real limit.
  app.use(express.json({ limit: '3mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRouter(container.authService, container.loginLimiter));
  // Booking routes are mounted first: "/api/events/:id/book" belongs to the bookings module.
  app.use('/api', bookingRouter(container.bookingService, container.requireAuth));
  // Picture routes come before the events router, whose routes all require login: GET image is public.
  app.use('/api/events', eventImageRouter(container.eventService, container.requireAuth));
  app.use('/api/events', eventRouter(container.eventService, container.requireAuth));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
