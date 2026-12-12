import request from 'supertest';
import { createApp } from '../src/app';
import { parseOrigins } from '../src/config/env';

describe('parseOrigins', () => {
  it('splits a comma-separated list and trims spaces and trailing slashes', () => {
    expect(parseOrigins(' https://a.vercel.app/ , http://localhost:5173')).toEqual([
      'https://a.vercel.app',
      'http://localhost:5173',
    ]);
  });

  it('falls back to the local dev server when unset', () => {
    expect(parseOrigins(undefined)).toEqual(['http://localhost:5173']);
  });
});

describe('CORS', () => {
  it('allows the configured frontend origin', async () => {
    const res = await request(createApp()).get('/api/health').set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('does not allow other origins', async () => {
    const res = await request(createApp()).get('/api/health').set('Origin', 'https://evil.example.com');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
