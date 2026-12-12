import request from 'supertest';
import { createApp } from '../src/app';
import { prisma, resetDatabase } from './helpers/db';
import { createEvent, createUserWithToken, daysFromNow, eventPayload } from './helpers/factories';

const app = createApp();
let admin: string;
let user: string;

beforeEach(async () => {
  await resetDatabase();
  admin = (await createUserWithToken('ADMIN')).auth;
  user = (await createUserWithToken('USER')).auth;
});
afterAll(() => prisma.$disconnect());

describe('authentication on event routes', () => {
  it('rejects requests without a token', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('rejects an invalid token', async () => {
    const res = await request(app).get('/api/events').set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
    expect(res.body.error.message).toMatch(/invalid or expired/i);
  });

  it('rejects a token for a user that no longer exists', async () => {
    const ghost = await createUserWithToken('USER');
    await prisma.user.delete({ where: { id: ghost.user.id } });
    const res = await request(app).get('/api/events').set('Authorization', ghost.auth);
    expect(res.status).toBe(401);
  });
});

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const body = eventPayload({ code: 'conc-001', description: 'An evening of jazz' });
    const res = await request(app).post('/api/events').set('Authorization', admin).send(body);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      code: 'CONC-001',
      name: body.name,
      venue: 'City Arena',
      category: 'CONCERT',
      startsAt: body.startsAt,
      price: 499.5,
      seatsAvailable: 100,
      description: 'An evening of jazz',
    });
  });

  it('forbids non-admin users', async () => {
    const res = await request(app).post('/api/events').set('Authorization', user).send(eventPayload());
    expect(res.status).toBe(403);
  });

  it('rejects a duplicate event code, ignoring letter case', async () => {
    await request(app).post('/api/events').set('Authorization', admin).send(eventPayload({ code: 'ROCK-1' }));
    const res = await request(app).post('/api/events').set('Authorization', admin).send(eventPayload({ code: 'rock-1' }));

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('An event with code "ROCK-1" already exists');
    expect(await prisma.event.count()).toBe(1);
  });

  it.each([
    ['missing name', { name: undefined }],
    ['blank venue', { venue: '  ' }],
    ['unknown category', { category: 'OPERA' }],
    ['invalid date', { startsAt: 'tomorrow' }],
    ['date in the past', { startsAt: daysFromNow(-1).toISOString() }],
    ['negative price', { price: -1 }],
    ['fractional seats', { seatsAvailable: 1.5 }],
    ['negative seats', { seatsAvailable: -5 }],
    ['code with spaces', { code: 'BAD CODE' }],
  ])('rejects %s with 400', async (_label, override) => {
    const res = await request(app).post('/api/events').set('Authorization', admin).send(eventPayload(override));
    expect(res.status).toBe(400);
    expect(await prisma.event.count()).toBe(0);
  });
});

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await createEvent({ name: 'Later', startsAt: daysFromNow(20) });
    await createEvent({ name: 'Past', startsAt: daysFromNow(-2) });
    await createEvent({ name: 'Sooner', startsAt: daysFromNow(2) });

    const res = await request(app).get('/api/events').set('Authorization', user);

    expect(res.status).toBe(200);
    expect(res.body.map((e: { name: string }) => e.name)).toEqual(['Sooner', 'Later']);
  });

  it('includes sold-out upcoming events so the UI can show them as sold out', async () => {
    await createEvent({ name: 'Sold out', seatsAvailable: 0 });
    const res = await request(app).get('/api/events').set('Authorization', user);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].seatsAvailable).toBe(0);
  });
});

describe('GET /api/events/:id', () => {
  it('returns one event', async () => {
    const event = await createEvent({ name: 'Single' });
    const res = await request(app).get(`/api/events/${event.id}`).set('Authorization', user);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Single');
  });

  it('returns 404 for an unknown or malformed id', async () => {
    const res1 = await request(app).get('/api/events/9b2f1c1e-0000-4000-8000-000000000000').set('Authorization', user);
    const res2 = await request(app).get('/api/events/not-a-uuid').set('Authorization', user);
    expect(res1.status).toBe(404);
    expect(res2.status).toBe(404);
  });
});

describe('PUT /api/events/:id', () => {
  it('lets an admin update some fields and leaves the rest unchanged', async () => {
    const event = await createEvent({ name: 'Old name', price: 100 });
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', admin)
      .send({ name: 'New name', price: 150 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'New name', price: 150, venue: event.venue, code: event.code });
  });

  it('allows keeping the same code', async () => {
    const event = await createEvent({ code: 'SAME-1' });
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', admin)
      .send({ code: 'same-1', name: 'Renamed' });
    expect(res.status).toBe(200);
  });

  it("rejects changing the code to another event's code", async () => {
    await createEvent({ code: 'TAKEN-1' });
    const event = await createEvent({ code: 'MINE-1' });
    const res = await request(app).put(`/api/events/${event.id}`).set('Authorization', admin).send({ code: 'taken-1' });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('An event with code "TAKEN-1" already exists');
    expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).code).toBe('MINE-1');
  });

  it('does not allow seats to be edited directly (use add-seats)', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const res = await request(app).put(`/api/events/${event.id}`).set('Authorization', admin).send({ seatsAvailable: 999 });
    expect(res.status).toBe(400);
    expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(10);
  });

  it('rejects an empty update', async () => {
    const event = await createEvent();
    const res = await request(app).put(`/api/events/${event.id}`).set('Authorization', admin).send({});
    expect(res.status).toBe(400);
  });

  it('forbids non-admin users', async () => {
    const event = await createEvent();
    const res = await request(app).put(`/api/events/${event.id}`).set('Authorization', user).send({ name: 'Hack' });
    expect(res.status).toBe(403);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app)
      .put('/api/events/9b2f1c1e-0000-4000-8000-000000000000')
      .set('Authorization', admin)
      .send({ name: 'x' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event', async () => {
    const event = await createEvent();
    const res = await request(app).delete(`/api/events/${event.id}`).set('Authorization', admin);
    expect(res.status).toBe(204);
    expect(await prisma.event.count()).toBe(0);
  });

  it('forbids non-admin users', async () => {
    const event = await createEvent();
    const res = await request(app).delete(`/api/events/${event.id}`).set('Authorization', user);
    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(1);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).delete('/api/events/9b2f1c1e-0000-4000-8000-000000000000').set('Authorization', admin);
    expect(res.status).toBe(404);
  });

  it('refuses to delete an event that has confirmed bookings', async () => {
    const event = await createEvent();
    const { user: buyer } = await createUserWithToken();
    await prisma.booking.create({ data: { userId: buyer.id, eventId: event.id, tickets: 2, totalPrice: 1000 } });

    const res = await request(app).delete(`/api/events/${event.id}`).set('Authorization', admin);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/confirmed bookings/i);
    expect(await prisma.event.count()).toBe(1);
  });

  it('deletes an event whose bookings were all cancelled, along with those bookings', async () => {
    const event = await createEvent();
    const { user: buyer } = await createUserWithToken();
    await prisma.booking.create({
      data: { userId: buyer.id, eventId: event.id, tickets: 2, totalPrice: 1000, status: 'CANCELLED' },
    });

    const res = await request(app).delete(`/api/events/${event.id}`).set('Authorization', admin);

    expect(res.status).toBe(204);
    expect(await prisma.booking.count()).toBe(0);
  });
});
