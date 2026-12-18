import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

let app, rz;
before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = 'memory';
  process.env.JWT_SECRET = 'x'.repeat(40);
  process.env.RAZORPAY_WEBHOOK_SECRET = 'whsec_test';
  app = (await import('../src/app.js')).default;
  rz = await import('../src/utils/razorpay.js');
});

// Reference values computed independently with: openssl dgst -sha256 -hmac <secret>
test('checkout signature: accepts the correct signature', () => {
  assert.equal(rz.verifyCheckoutSignature('order_1', 'pay_1', '52115a0d3400de9e86aade1f1b6eba9e8974604f4e267a9e9a16633a4c8dd2cb', 'secret'), true);
});
test('checkout signature: rejects tampered ids, wrong secret, bad input', () => {
  assert.equal(rz.verifyCheckoutSignature('order_2', 'pay_1', '52115a0d3400de9e86aade1f1b6eba9e8974604f4e267a9e9a16633a4c8dd2cb', 'secret'), false);
  assert.equal(rz.verifyCheckoutSignature('order_1', 'pay_1', '52115a0d3400de9e86aade1f1b6eba9e8974604f4e267a9e9a16633a4c8dd2cb', 'other'), false);
  assert.equal(rz.verifyCheckoutSignature('order_1', 'pay_1', undefined, 'secret'), false);
  assert.equal(rz.verifyCheckoutSignature('order_1', 'pay_1', 'short', 'secret'), false);
});
test('webhook signature: checks the raw bytes', () => {
  const raw = Buffer.from('{"event":"payment.captured"}');
  assert.equal(rz.verifyWebhookSignature(raw, '4f463a57dd128675850163391f0311888616d57bccca75c774c9cdb28134f851', 'whsec_test'), true);
  assert.equal(rz.verifyWebhookSignature(Buffer.from('{"event":"payment.captured" }'), '4f463a57dd128675850163391f0311888616d57bccca75c774c9cdb28134f851', 'whsec_test'), false);
  assert.equal(rz.verifyWebhookSignature(undefined, '4f463a57dd128675850163391f0311888616d57bccca75c774c9cdb28134f851', 'whsec_test'), false);
});
test('webhook route: bad or missing signature is rejected before any database use', async () => {
  const body = '{"event":"payment.captured"}';
  let r = await request(app).post('/api/v1/payments/razorpay/webhook').set('Content-Type', 'application/json').set('x-razorpay-signature', 'deadbeef').send(body);
  assert.equal(r.status, 401);
  r = await request(app).post('/api/v1/payments/razorpay/webhook').set('Content-Type', 'application/json').send(body);
  assert.equal(r.status, 401);
});
test('payment routes need a logged-in user', async () => {
  for (const p of ['/api/v1/payments/razorpay/order', '/api/v1/payments/razorpay/verify']) {
    const r = await request(app).post(p).send({});
    assert.equal(r.status, 401, p);
  }
});
test('webhook route: a correctly signed body is accepted end to end', async () => {
  const r = await request(app).post('/api/v1/payments/razorpay/webhook').set('Content-Type', 'application/json')
    .set('x-razorpay-signature', '4f463a57dd128675850163391f0311888616d57bccca75c774c9cdb28134f851').send('{"event":"payment.captured"}');
  assert.equal(r.status, 200);
  assert.equal(r.body.received, true);
});
