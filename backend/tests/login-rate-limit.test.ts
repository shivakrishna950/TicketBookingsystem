import request from 'supertest';
import { createApp } from '../src/app';
import { createContainer } from '../src/container';
import { prisma, resetDatabase } from './helpers/db';

/** A fresh app (and so a fresh attempt counter) allowing 3 failed logins per minute. */
const buildApp = () => createApp(createContainer(prisma, { loginMaxAttempts: 3, loginWindowMs: 60_000 }));
const user = { name: 'Asha Rao', email: 'asha@example.com', password: 'secret123' };
const login = (app: ReturnType<typeof buildApp>, email: string, password: string) =>
  request(app).post('/api/auth/login').send({ email, password });

beforeEach(async () => {
  await resetDatabase();
  await request(buildApp()).post('/api/auth/register').send(user);
});
afterAll(() => prisma.$disconnect());

describe('login rate limiting', () => {
  it('blocks an account after too many failed attempts, even with the right password', async () => {
    const app = buildApp();
    for (let i = 0; i < 3; i++) expect((await login(app, user.email, 'wrong-pass')).status).toBe(401);

    const blocked = await login(app, user.email, user.password);
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.message).toBe('Too many failed login attempts. Try again in 1 minute.');
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('counts attempts per account, so other accounts can still log in', async () => {
    const app = buildApp();
    for (let i = 0; i < 4; i++) await login(app, user.email, 'wrong-pass');

    expect((await login(app, 'someone@example.com', 'whatever1')).status).toBe(401);
  });

  it('treats the email case-insensitively', async () => {
    const app = buildApp();
    for (let i = 0; i < 3; i++) await login(app, 'ASHA@Example.com', 'wrong-pass');

    expect((await login(app, user.email, user.password)).status).toBe(429);
  });

  it('does not count successful logins and resets the counter after one', async () => {
    const app = buildApp();
    await login(app, user.email, 'wrong-pass');
    await login(app, user.email, 'wrong-pass');
    expect((await login(app, user.email, user.password)).status).toBe(200);

    // The counter started again: three more failures are allowed before the block.
    for (let i = 0; i < 3; i++) expect((await login(app, user.email, 'wrong-pass')).status).toBe(401);
    expect((await login(app, user.email, user.password)).status).toBe(429);
  });

  it('does not limit registration', async () => {
    const app = buildApp();
    for (let i = 0; i < 5; i++) await login(app, user.email, 'wrong-pass');

    const res = await request(app).post('/api/auth/register').send({ ...user, email: 'new@example.com' });
    expect(res.status).toBe(201);
  });
});
