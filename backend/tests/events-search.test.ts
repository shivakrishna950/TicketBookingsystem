import request from 'supertest';
import { createApp } from '../src/app';
import { prisma, resetDatabase } from './helpers/db';
import { createEvent, createUserWithToken, daysFromNow } from './helpers/factories';

const app = createApp();
let auth: string;

const search = (query: Record<string, string | number>) =>
  request(app).get('/api/events/search').query(query).set('Authorization', auth);
const names = (body: { name: string }[]) => body.map((e) => e.name);

beforeAll(async () => {
  await resetDatabase();
  auth = (await createUserWithToken()).auth;
  await createEvent({ name: 'Jazz Night', venue: 'Blue Note Club', category: 'CONCERT', price: 800, startsAt: daysFromNow(3) });
  await createEvent({ name: 'Rock Fest', venue: 'City Stadium', category: 'CONCERT', price: 1500, startsAt: daysFromNow(10) });
  await createEvent({ name: 'Tech Summit', venue: 'Expo Centre', category: 'CONFERENCE', price: 3000, startsAt: daysFromNow(20) });
  await createEvent({ name: 'Derby Match', venue: 'City Stadium', category: 'SPORTS', price: 600, startsAt: daysFromNow(30) });
  await createEvent({ name: 'Old Jazz Night', venue: 'Blue Note Club', category: 'CONCERT', price: 800, startsAt: daysFromNow(-3) });
});
afterAll(() => prisma.$disconnect());

describe('GET /api/events/search', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/events/search');
    expect(res.status).toBe(401);
  });

  it('returns all upcoming events when no filters are given', async () => {
    const res = await search({});
    expect(res.status).toBe(200);
    expect(names(res.body)).toEqual(['Jazz Night', 'Rock Fest', 'Tech Summit', 'Derby Match']);
  });

  it('matches part of the name, ignoring case, and skips past events', async () => {
    const res = await search({ name: 'jAzZ' });
    expect(names(res.body)).toEqual(['Jazz Night']);
  });

  it('filters by venue', async () => {
    const res = await search({ venue: 'stadium' });
    expect(names(res.body)).toEqual(['Rock Fest', 'Derby Match']);
  });

  it('filters by category, ignoring case', async () => {
    const res = await search({ category: 'concert' });
    expect(names(res.body)).toEqual(['Jazz Night', 'Rock Fest']);
  });

  it('filters by date range (inclusive)', async () => {
    const res = await search({ from: daysFromNow(5).toISOString(), to: daysFromNow(25).toISOString() });
    expect(names(res.body)).toEqual(['Rock Fest', 'Tech Summit']);
  });

  it('filters by price range (inclusive)', async () => {
    const res = await search({ minPrice: 600, maxPrice: 1500 });
    expect(names(res.body)).toEqual(['Jazz Night', 'Rock Fest', 'Derby Match']);
  });

  it('matches free text "q" against name or venue', async () => {
    const res = await search({ q: 'expo' });
    expect(names(res.body)).toEqual(['Tech Summit']);
  });

  it('combines filters', async () => {
    const res = await search({ venue: 'city', category: 'SPORTS', maxPrice: 1000 });
    expect(names(res.body)).toEqual(['Derby Match']);
  });

  it('returns an empty list when nothing matches', async () => {
    const res = await search({ name: 'opera' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it.each([
    ['unknown category', { category: 'OPERA' }],
    ['non-numeric price', { minPrice: 'cheap' }],
    ['min price above max price', { minPrice: 1000, maxPrice: 10 }],
    ['invalid date', { from: 'someday' }],
    ['from after to', { from: daysFromNow(10).toISOString(), to: daysFromNow(1).toISOString() }],
  ])('rejects %s with 400', async (_label, query) => {
    const res = await search(query as Record<string, string | number>);
    expect(res.status).toBe(400);
  });
});
