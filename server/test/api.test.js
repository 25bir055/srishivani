// Smoke tests that need no database: routing, validation, auth gates, security headers.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

let app;
before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = 'memory';
  process.env.JWT_SECRET = 'x'.repeat(40);
  app = (await import('../src/app.js')).default;
});

test('health check', async () => {
  const r = await request(app).get('/health');
  assert.equal(r.status, 200);
  assert.equal(r.body.status, 'ok');
});
test('security headers are set and x-powered-by is hidden', async () => {
  const r = await request(app).get('/health');
  assert.ok(r.headers['x-content-type-options']);
  assert.equal(r.headers['x-powered-by'], undefined);
});
test('unknown route returns JSON 404', async () => {
  const r = await request(app).get('/api/v1/nope');
  assert.equal(r.status, 404);
});
test('register rejects a weak password and a bad email', async () => {
  const r = await request(app).post('/api/v1/auth/register').send({ name: 'A', email: 'bad', password: 'short' });
  assert.equal(r.status, 400);
  assert.ok(r.body.details.length >= 3);
});
test('malformed JSON gives 400, not a stack trace', async () => {
  const r = await request(app).post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{bad');
  assert.equal(r.status, 400);
  assert.equal(r.body.stack, undefined);
});
test('protected routes need a token', async () => {
  for (const [m, p] of [['get', '/api/v1/auth/me'], ['post', '/api/v1/orders'], ['get', '/api/v1/orders/mine'], ['get', '/api/v1/admin/stats'], ['post', '/api/v1/products'], ['get', '/api/v1/coupons']]) {
    const r = await request(app)[m](p);
    assert.equal(r.status, 401, `${m} ${p}`);
  }
});
test('a forged token is rejected', async () => {
  const r = await request(app).get('/api/v1/admin/stats').set('Authorization', 'Bearer not.a.token');
  assert.equal(r.status, 401);
});
test('product list rejects bad query values', async () => {
  const r = await request(app).get('/api/v1/products?limit=9999&sort=hack');
  assert.equal(r.status, 400);
});
test('CORS does not allow an unknown origin', async () => {
  const r = await request(app).get('/health').set('Origin', 'https://evil.example');
  assert.equal(r.headers['access-control-allow-origin'], undefined);
});
