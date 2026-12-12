import request from 'supertest';
import { createApp } from '../src/app';
import { prisma, resetDatabase } from './helpers/db';
import { createEvent, createUserWithToken, daysFromNow } from './helpers/factories';

const app = createApp();
let admin: string;
let buyer: Awaited<ReturnType<typeof createUserWithToken>>;

const seatsOf = async (id: string) => (await prisma.event.findUniqueOrThrow({ where: { id } })).seatsAvailable;
const book = (eventId: string, body: unknown, auth = buyer.auth) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', auth).send(body as object);

beforeEach(async () => {
  await resetDatabase();
  admin = (await createUserWithToken('ADMIN')).auth;
  buyer = await createUserWithToken('USER');
});
afterAll(() => prisma.$disconnect());

describe('POST /api/events/:id/book', () => {
  it('books tickets, stores the booking and decreases seats available', async () => {
    const event = await createEvent({ price: 250.5, seatsAvailable: 10 });

    const res = await book(event.id, { tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      tickets: 2,
      totalPrice: 501,
      status: 'CONFIRMED',
      bookedAt: expect.any(String),
      cancelledAt: null,
      event: { id: event.id, name: event.name, code: event.code },
    });
    expect(await seatsOf(event.id)).toBe(8);

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: res.body.id } });
    expect(stored.userId).toBe(buyer.user.id);
    expect(stored.eventId).toBe(event.id);
    expect(stored.totalPrice.toNumber()).toBe(501);
  });

  it('allows booking every remaining seat', async () => {
    const event = await createEvent({ seatsAvailable: 3 });
    const res = await book(event.id, { tickets: 3 });
    expect(res.status).toBe(201);
    expect(await seatsOf(event.id)).toBe(0);
  });

  it.each([
    ['zero tickets', { tickets: 0 }],
    ['negative tickets', { tickets: -2 }],
    ['fractional tickets', { tickets: 1.5 }],
    ['tickets as a string', { tickets: '2' }],
    ['missing tickets', {}],
  ])('rejects %s with 400 and leaves seats unchanged', async (_label, body) => {
    const event = await createEvent({ seatsAvailable: 10 });
    const res = await book(event.id, body);
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/tickets/i);
    expect(await seatsOf(event.id)).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('rejects more tickets than seats available with a clear message', async () => {
    const event = await createEvent({ seatsAvailable: 3 });
    const res = await book(event.id, { tickets: 4 });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Only 3 seats are available for this event');
    expect(await seatsOf(event.id)).toBe(3);
  });

  it('rejects booking a sold-out event', async () => {
    const event = await createEvent({ seatsAvailable: 0 });
    const res = await book(event.id, { tickets: 1 });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('This event is sold out');
  });

  it('rejects booking an event that has already started', async () => {
    const event = await createEvent({ startsAt: daysFromNow(-1), seatsAvailable: 10 });
    const res = await book(event.id, { tickets: 1 });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('This event has already started and can no longer be booked');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await book('9b2f1c1e-0000-4000-8000-000000000000', { tickets: 1 });
    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const event = await createEvent();
    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  it('never oversells when requests arrive at the same time', async () => {
    const event = await createEvent({ seatsAvailable: 5 });
    const results = await Promise.all([book(event.id, { tickets: 3 }), book(event.id, { tickets: 3 })]);

    expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
    expect(await seatsOf(event.id)).toBe(2);
    expect(await prisma.booking.count()).toBe(1);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  const addSeats = (eventId: string, body: unknown, auth = admin) =>
    request(app).post(`/api/events/${eventId}/add-seats`).set('Authorization', auth).send(body as object);

  it('lets an admin add seats', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const res = await addSeats(event.id, { seats: 50 });
    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
    expect(await seatsOf(event.id)).toBe(60);
  });

  it('forbids non-admin users', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const res = await addSeats(event.id, { seats: 5 }, buyer.auth);
    expect(res.status).toBe(403);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it.each([
    ['zero', { seats: 0 }],
    ['negative', { seats: -5 }],
    ['fractional', { seats: 2.5 }],
    ['missing', {}],
  ])('rejects %s seats with 400', async (_label, body) => {
    const event = await createEvent({ seatsAvailable: 10 });
    const res = await addSeats(event.id, body);
    expect(res.status).toBe(400);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await addSeats('9b2f1c1e-0000-4000-8000-000000000000', { seats: 5 });
    expect(res.status).toBe(404);
  });
});
