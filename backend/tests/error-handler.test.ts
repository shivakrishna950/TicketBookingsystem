import express from 'express';
import request from 'supertest';
import { createApp } from '../src/app';
import { errorHandler } from '../src/middleware/errorHandler';

describe('error handling', () => {
  it('answers malformed JSON with a 400', async () => {
    const res = await request(createApp())
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Request body is not valid JSON');
  });

  it('hides the details of unexpected errors behind a generic 500', async () => {
    const app = express();
    app.get('/boom', () => {
      throw new Error('database password is hunter2');
    });
    app.use(errorHandler);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    const res = await request(app).get('/boom');

    expect(res.status).toBe(500);
    expect(res.body.error.message).toBe('Something went wrong');
    expect(JSON.stringify(res.body)).not.toContain('hunter2');
  });
});
