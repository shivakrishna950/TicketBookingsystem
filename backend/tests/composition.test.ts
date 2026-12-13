import request from 'supertest';
import type { RequestHandler } from 'express';
import { createApp } from '../src/app';
import type { Container } from '../src/container';

/**
 * Because routers receive their services from the composition root,
 * the HTTP layer can be exercised with fakes and no database at all.
 */
describe('createApp with injected dependencies', () => {
  const loggedInAs =
    (role: 'USER' | 'ADMIN'): RequestHandler =>
    (_req, res, next) => {
      res.locals.user = { id: 'user-1', role };
      next();
    };

  function fakeContainer(role: 'USER' | 'ADMIN' = 'USER') {
    return {
      requireAuth: loggedInAs(role),
      authService: {},
      loginLimiter: { middleware: (_req: unknown, _res: unknown, next: () => void) => next(), reset: async () => {} },
      eventService: { listUpcoming: jest.fn().mockResolvedValue([{ id: 'e1', name: 'Fake event' }]) },
      bookingService: { listForUser: jest.fn().mockResolvedValue([]) },
    } as unknown as Container & {
      eventService: { listUpcoming: jest.Mock };
      bookingService: { listForUser: jest.Mock };
    };
  }

  it('delegates GET /api/events to the event service', async () => {
    const container = fakeContainer();
    const res = await request(createApp(container)).get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ id: 'e1', name: 'Fake event' }]);
    expect(container.eventService.listUpcoming).toHaveBeenCalled();
  });

  it('passes the authenticated user to the booking service', async () => {
    const container = fakeContainer();
    await request(createApp(container)).get('/api/bookings/me');
    expect(container.bookingService.listForUser).toHaveBeenCalledWith('user-1');
  });

  it('still applies role checks in front of the services', async () => {
    const res = await request(createApp(fakeContainer('USER'))).post('/api/events').send({});
    expect(res.status).toBe(403);
  });
});
