import request from 'supertest';
import { createApp } from '../src/app';
import { prisma, resetDatabase } from './helpers/db';
import { createEvent, createUserWithToken, daysFromNow } from './helpers/factories';

const app = createApp();
type Account = Awaited<ReturnType<typeof createUserWithToken>>;
let alice: Account;
let bob: Account;

const book = (eventId: string, tickets: number, who: Account) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', who.auth).send({ tickets });
const cancel = (bookingId: string, who: Account) =>
  request(app).post(`/api/bookings/${bookingId}/cancel`).set('Authorization', who.auth);
const seatsOf = async (id: string) => (await prisma.event.findUniqueOrThrow({ where: { id } })).seatsAvailable;

beforeEach(async () => {
  await resetDatabase();
  alice = await createUserWithToken();
  bob = await createUserWithToken();
});
afterAll(() => prisma.$disconnect());

describe('GET /api/bookings/me', () => {
  it("returns only the logged-in user's bookings, newest first", async () => {
    const first = await createEvent({ name: 'First' });
    const second = await createEvent({ name: 'Second' });
    await book(first.id, 1, alice);
    await book(second.id, 2, alice);
    await book(first.id, 5, bob);

    const res = await request(app).get('/api/bookings/me').set('Authorization', alice.auth);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((b: { event: { name: string } }) => b.event.name)).toEqual(['Second', 'First']);
  });

  it('keeps the total price from booking time even if the event price changes later', async () => {
    const event = await createEvent({ price: 100 });
    await book(event.id, 3, alice);
    await prisma.event.update({ where: { id: event.id }, data: { price: 999 } });

    const res = await request(app).get('/api/bookings/me').set('Authorization', alice.auth);

    expect(res.body[0].totalPrice).toBe(300);
    expect(res.body[0].event.price).toBe(999);
  });

  it('includes cancelled bookings with their status', async () => {
    const event = await createEvent();
    const booked = await book(event.id, 1, alice);
    await cancel(booked.body.id, alice);

    const res = await request(app).get('/api/bookings/me').set('Authorization', alice.auth);
    expect(res.body[0].status).toBe('CANCELLED');
  });

  it('returns an empty list for a user without bookings', async () => {
    const res = await request(app).get('/api/bookings/me').set('Authorization', bob.auth);
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/bookings/me');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels the booking and returns its tickets to the event', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const booked = await book(event.id, 4, alice);
    expect(await seatsOf(event.id)).toBe(6);

    const res = await cancel(booked.body.id, alice);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: booked.body.id, status: 'CANCELLED', cancelledAt: expect.any(String) });
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('does not allow a booking to be cancelled twice', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const booked = await book(event.id, 4, alice);
    await cancel(booked.body.id, alice);

    const res = await cancel(booked.body.id, alice);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('This booking has already been cancelled');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns seats only once when two cancellations arrive together', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const booked = await book(event.id, 4, alice);

    const results = await Promise.all([cancel(booked.body.id, alice), cancel(booked.body.id, alice)]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it("forbids cancelling someone else's booking", async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const booked = await book(event.id, 2, alice);

    const res = await cancel(booked.body.id, bob);

    expect(res.status).toBe(403);
    expect(res.body.error.message).toBe('You can only cancel your own bookings');
    expect(await seatsOf(event.id)).toBe(8);
  });

  it('forbids even an admin from cancelling another user’s booking', async () => {
    const admin = await createUserWithToken('ADMIN');
    const event = await createEvent();
    const booked = await book(event.id, 2, alice);
    const res = await cancel(booked.body.id, admin);
    expect(res.status).toBe(403);
  });

  it('refuses to cancel once the event has started', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const booked = await book(event.id, 2, alice);
    await prisma.event.update({ where: { id: event.id }, data: { startsAt: daysFromNow(-1) } });

    const res = await cancel(booked.body.id, alice);

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('This event has already started, so the booking can no longer be cancelled');
    expect((await prisma.booking.findUniqueOrThrow({ where: { id: booked.body.id } })).status).toBe('CONFIRMED');
    expect(await seatsOf(event.id)).toBe(8);
  });

  it('returns 404 for an unknown or malformed booking id', async () => {
    expect((await cancel('9b2f1c1e-0000-4000-8000-000000000000', alice)).status).toBe(404);
    expect((await cancel('nope', alice)).status).toBe(404);
  });

  it('requires authentication', async () => {
    const res = await request(app).post('/api/bookings/9b2f1c1e-0000-4000-8000-000000000000/cancel');
    expect(res.status).toBe(401);
  });
});
