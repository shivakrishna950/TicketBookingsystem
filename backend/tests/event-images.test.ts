import request from 'supertest';
import { createApp } from '../src/app';
import { prisma, resetDatabase } from './helpers/db';
import { createEvent, createUserWithToken } from './helpers/factories';

const app = createApp();
let admin: string;
let user: string;

/** A real 1x1 PNG. */
const PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const pngDataUrl = `data:image/png;base64,${PNG_BASE64}`;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const upload = (eventId: string, image: string, auth = admin) =>
  request(app).put(`/api/events/${eventId}/image`).set('Authorization', auth).send({ image });

beforeEach(async () => {
  await resetDatabase();
  admin = (await createUserWithToken('ADMIN')).auth;
  user = (await createUserWithToken('USER')).auth;
});
afterAll(() => prisma.$disconnect());

describe('PUT /api/events/:id/image', () => {
  it('lets an admin attach a picture and returns a versioned image URL', async () => {
    const event = await createEvent();
    const res = await upload(event.id, pngDataUrl);

    expect(res.status).toBe(200);
    expect(res.body.imageUrl).toMatch(new RegExp(`^/api/events/${event.id}/image\\?v=\\d+$`));
    const stored = await prisma.event.findUniqueOrThrow({ where: { id: event.id }, select: { imageData: true, imageType: true } });
    expect(stored.imageType).toBe('image/png');
    expect(Buffer.from(stored.imageData!).equals(Buffer.from(PNG_BASE64, 'base64'))).toBe(true);
  });

  it('forbids non-admin users', async () => {
    const event = await createEvent();
    const res = await upload(event.id, pngDataUrl, user);
    expect(res.status).toBe(403);
  });

  it('requires authentication', async () => {
    const event = await createEvent();
    const res = await request(app).put(`/api/events/${event.id}/image`).send({ image: pngDataUrl });
    expect(res.status).toBe(401);
  });

  it.each([
    ['a missing image', undefined],
    ['plain text', 'hello'],
    ['an unsupported type (GIF)', `data:image/gif;base64,${PNG_BASE64}`],
    ['broken base64', 'data:image/png;base64,***'],
  ])('rejects %s with 400', async (_label, image) => {
    const event = await createEvent();
    const res = await upload(event.id, image as string);
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/image/i);
  });

  it('rejects a file whose contents do not match its declared type', async () => {
    const event = await createEvent();
    const notReallyPng = Buffer.from('<script>alert(1)</script>').toString('base64');
    const res = await upload(event.id, `data:image/png;base64,${notReallyPng}`);
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('The file is not a valid JPEG, PNG or WebP image');
  });

  it('rejects images larger than 2 MB', async () => {
    const event = await createEvent();
    const big = Buffer.concat([PNG_SIGNATURE, Buffer.alloc(2 * 1024 * 1024)]);
    const res = await upload(event.id, `data:image/png;base64,${big.toString('base64')}`);
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Image must be 2 MB or smaller');
  });

  it('answers an oversized request body with 413', async () => {
    const event = await createEvent();
    const res = await upload(event.id, `data:image/png;base64,${'A'.repeat(4 * 1024 * 1024)}`);
    expect(res.status).toBe(413);
    expect(res.body.error.message).toMatch(/too large/i);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await upload('9b2f1c1e-0000-4000-8000-000000000000', pngDataUrl);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/events/:id/image', () => {
  it('serves the picture publicly with its content type and long-lived caching', async () => {
    const event = await createEvent();
    const { body } = await upload(event.id, pngDataUrl);

    const res = await request(app).get(body.imageUrl);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('image/png');
    expect(res.headers['cache-control']).toBe('public, max-age=31536000, immutable');
    expect(Buffer.from(res.body).equals(Buffer.from(PNG_BASE64, 'base64'))).toBe(true);
  });

  it('returns 404 when the event has no picture', async () => {
    const event = await createEvent();
    const res = await request(app).get(`/api/events/${event.id}/image`);
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/events/:id/image', () => {
  it('lets an admin remove the picture', async () => {
    const event = await createEvent();
    await upload(event.id, pngDataUrl);

    const res = await request(app).delete(`/api/events/${event.id}/image`).set('Authorization', admin);

    expect(res.status).toBe(200);
    expect(res.body.imageUrl).toBeNull();
    expect((await request(app).get(`/api/events/${event.id}/image`)).status).toBe(404);
  });

  it('forbids non-admin users', async () => {
    const event = await createEvent();
    const res = await request(app).delete(`/api/events/${event.id}/image`).set('Authorization', user);
    expect(res.status).toBe(403);
  });
});

describe('image URLs in other responses', () => {
  it('lists events with imageUrl and never the raw image bytes', async () => {
    const withPicture = await createEvent({ name: 'With picture' });
    await createEvent({ name: 'Without picture' });
    await upload(withPicture.id, pngDataUrl);

    const res = await request(app).get('/api/events').set('Authorization', user);

    const byName = Object.fromEntries(res.body.map((e: { name: string }) => [e.name, e]));
    expect(byName['With picture'].imageUrl).toMatch(/\/image\?v=\d+$/);
    expect(byName['Without picture'].imageUrl).toBeNull();
    expect(JSON.stringify(res.body)).not.toContain('imageData');
  });

  it("includes the event's imageUrl in bookings", async () => {
    const event = await createEvent();
    await upload(event.id, pngDataUrl);
    const booked = await request(app).post(`/api/events/${event.id}/book`).set('Authorization', user).send({ tickets: 1 });
    expect(booked.body.event.imageUrl).toMatch(/\/image\?v=\d+$/);
  });
});
