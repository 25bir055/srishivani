import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';

const URI = 'memory';
const hmac = (data, secret) => crypto.createHmac('sha256', secret).update(data).digest('hex');
const addr = { name: 'Test Buyer', phone: '9876543210', line: '12 Temple Street, Mylapore', city: 'Chennai', state: 'Tamil Nadu', pin: '600004' };

describe('PostgreSQL integration', () => {
  let app, db, M, adminTok, custTok, cust2Tok, cat, prodA, prodB, prodC, order1, order2;
  const H = (t) => ({ Authorization: `Bearer ${t}` });

  before(async () => {
    Object.assign(process.env, {
      NODE_ENV: 'test', DATABASE_URL: URI, JWT_SECRET: 'y'.repeat(40),
      RAZORPAY_KEY_ID: 'rzp_test_x', RAZORPAY_KEY_SECRET: 'key_secret_it', RAZORPAY_WEBHOOK_SECRET: 'whsec_it',
    });
    db = await import('../src/config/db.js'); await db.connectDb();
    app = (await import('../src/app.js')).default;
    M = {
      User: (await import('../src/models/User.js')).User, Order: (await import('../src/models/Order.js')).Order,
      Product: (await import('../src/models/Product.js')).Product, Review: (await import('../src/models/Review.js')).Review,
      jobs: await import('../src/jobs/expireUnpaid.js'),
    };
    const bcrypt = (await import('bcryptjs')).default;
    await M.User.create({ name: 'Admin', email: 'admin@test.in', passwordHash: await bcrypt.hash('AdminPass123', 4), role: 'admin' });

  });
  after(async () => { await db.disconnect(); });

  test('readiness reports ready once the database is connected', async () => {
    assert.equal((await request(app).get('/ready')).status, 200);
  });

  test('register / login / duplicate / wrong password / cannot self-promote', async () => {
    let r = await request(app).post('/api/v1/auth/register').send({ name: 'Anita S', email: 'Anita@Test.in', password: 'Silk12345', role: 'admin' });
    assert.equal(r.status, 201); assert.equal(r.body.user.role, 'customer'); assert.equal(r.body.user.passwordHash, undefined);
    custTok = r.body.token;
    assert.equal((await request(app).post('/api/v1/auth/register').send({ name: 'Dup', email: 'anita@test.in', password: 'Silk12345' })).status, 409);
    assert.equal((await request(app).post('/api/v1/auth/login').send({ email: 'anita@test.in', password: 'WrongPass1' })).status, 401);
    r = await request(app).post('/api/v1/auth/login').send({ email: 'ANITA@test.in', password: 'Silk12345' });
    assert.equal(r.status, 200);
    r = await request(app).post('/api/v1/auth/register').send({ name: 'Priya K', email: 'priya@test.in', password: 'Silk12345' });
    cust2Tok = r.body.token;
    r = await request(app).post('/api/v1/auth/login').send({ email: 'admin@test.in', password: 'AdminPass123' });
    adminTok = r.body.token; assert.equal(r.body.user.role, 'admin');
  });

  test('admin-only routes: customer gets 403, admin succeeds, price > MRP rejected', async () => {
    assert.equal((await request(app).post('/api/v1/categories').set(H(custTok)).send({ name: 'Sarees' })).status, 403);
    let r = await request(app).post('/api/v1/categories').set(H(adminTok)).send({ name: 'Sarees' });
    assert.equal(r.status, 201); cat = r.body.category;
    const base = { category: cat._id, stock: 5, sizes: ['M', 'L'] };
    r = await request(app).post('/api/v1/products').set(H(adminTok)).send({ ...base, name: 'Bad Price', price: 1500, mrp: 1000 });
    assert.equal(r.status, 400);
    r = await request(app).post('/api/v1/products').set(H(adminTok)).send({ ...base, name: 'Silk Saree A', price: 1000, mrp: 1200 });
    assert.equal(r.status, 201); prodA = r.body.product;
    r = await request(app).post('/api/v1/products').set(H(adminTok)).send({ category: cat._id, name: 'Saree B', price: 500, mrp: 600, stock: 3 });
    prodB = r.body.product;
    r = await request(app).post('/api/v1/products').set(H(adminTok)).send({ category: cat._id, name: 'Saree C', price: 3000, mrp: 3500, stock: 10 });
    prodC = r.body.product;
    r = await request(app).post('/api/v1/products').set(H(adminTok)).send({ ...base, name: 'Bad Image', price: 1, mrp: 2, images: [{ url: 'https://evil.example/x.jpg' }] });
    assert.equal(r.status, 400);
  });

  test('catalogue: filters, sort, slug lookup, no inactive items', async () => {
    let r = await request(app).get(`/api/v1/products?category=sarees&sort=price_asc`);
    assert.deepEqual(r.body.items.map((p) => p.name), ['Saree B', 'Silk Saree A', 'Saree C']);
    r = await request(app).get('/api/v1/products?minPrice=900&maxPrice=1100');
    assert.equal(r.body.total, 1);
    r = await request(app).get(`/api/v1/products?q=${encodeURIComponent('.*')}`);
    assert.equal(r.status, 200); assert.equal(r.body.total, 0); // regex characters are escaped, not executed
    assert.equal((await request(app).get(`/api/v1/products/${prodA.slug}`)).status, 200);
  });

  test('orders: server-side pricing, shipping rule, coupon, stock, bad input', async () => {
    const place = (tok, body) => request(app).post('/api/v1/orders').set(H(tok)).send({ address: addr, paymentMethod: 'online', ...body });
    // client-sent price is ignored (and unknown fields are stripped)
    let r = await place(custTok, { items: [{ productId: prodA._id, qty: 2, size: 'M', price: 1 }] });
    assert.equal(r.status, 201); order1 = r.body.order;
    assert.equal(order1.subtotal, 2000); assert.equal(order1.shipping, 0); assert.equal(order1.total, 2000);
    assert.equal((await M.Product.findById(prodA._id)).stock, 3);
    assert.equal((await place(custTok, { items: [{ productId: prodA._id, qty: 11, size: 'M' }] })).status, 400); // max 10 per line
    assert.equal((await place(custTok, { items: [{ productId: prodA._id, qty: 4, size: 'M' }] })).status, 409); // not enough stock
    assert.equal((await M.Product.findById(prodA._id)).stock, 3);
    assert.equal((await place(custTok, { items: [{ productId: prodA._id, qty: 1, size: 'XXL' }] })).status, 400); // bad size
    r = await place(custTok, { items: [{ productId: prodA._id, qty: 1, size: 'L' }] });
    assert.equal(r.body.order.shipping, 99); assert.equal(r.body.order.total, 1099);
    await request(app).post('/api/v1/coupons').set(H(adminTok)).send({ code: 'silk10', pct: 10 });
    r = await place(custTok, { items: [{ productId: prodA._id, qty: 1, size: 'L' }], coupon: 'SILK10' });
    assert.equal(r.body.order.discount, 100); assert.equal(r.body.order.total, 999);
    assert.equal((await place(custTok, { items: [{ productId: prodB._id, qty: 1 }], coupon: 'NOPE' })).status, 400);
    assert.equal((await M.Product.findById(prodA._id)).stock, 1);
  });

  test('stock is safe under concurrent orders (3 in stock, 5 buyers at once)', async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () =>
      request(app).post('/api/v1/orders').set(H(custTok)).send({ address: addr, paymentMethod: 'online', items: [{ productId: prodB._id, qty: 1 }] })));
    const codes = results.map((r) => r.status).sort();
    assert.deepEqual(codes, [201, 201, 201, 409, 409]);
    assert.equal((await M.Product.findById(prodB._id)).stock, 0);
  });

  test('order privacy and cancellation restores stock', async () => {
    assert.equal((await request(app).get(`/api/v1/orders/${order1._id}`).set(H(cust2Tok))).status, 404);
    assert.equal((await request(app).get(`/api/v1/orders/${order1._id}`).set(H(custTok))).status, 200);
    assert.equal((await request(app).patch(`/api/v1/orders/${order1._id}/status`).set(H(custTok)).send({ status: 'Delivered' })).status, 403);
    let r = await request(app).patch(`/api/v1/orders/${order1._id}/status`).set(H(adminTok)).send({ status: 'Cancelled' });
    assert.equal(r.status, 200);
    assert.equal((await M.Product.findById(prodA._id)).stock, 3);
    assert.equal((await request(app).patch(`/api/v1/orders/${order1._id}/status`).set(H(adminTok)).send({ status: 'Shipped' })).status, 409);
    assert.equal((await M.Product.findById(prodA._id)).stock, 3); // no double restore
  });

  test('reviews: buyers only, held for approval, rating updates on approve', async () => {
    const url = `/api/v1/reviews/product/${prodA._id}`;
    assert.equal((await request(app).post(url).set(H(cust2Tok)).send({ rating: 5, text: 'Lovely saree' })).status, 403);
    let r = await request(app).post(url).set(H(custTok)).send({ rating: 4, text: 'Lovely saree, nice zari' });
    assert.equal(r.status, 201);
    assert.equal((await request(app).post(url).set(H(custTok)).send({ rating: 4, text: 'Again again' })).status, 409);
    assert.equal((await request(app).get(url)).body.reviews.length, 0);
    await request(app).patch(`/api/v1/reviews/${r.body.review._id}/approve`).set(H(adminTok));
    assert.equal((await request(app).get(url)).body.reviews.length, 1);
    const p = await M.Product.findById(prodA._id); assert.equal(p.ratingAvg, 4); assert.equal(p.ratingCount, 1);
  });

  test('online payment: signature verify, wrong signature, idempotency', async () => {
    let r = await request(app).post('/api/v1/orders').set(H(custTok)).send({ address: addr, paymentMethod: 'online', items: [{ productId: prodC._id, qty: 1 }] });
    assert.equal(r.status, 201); order2 = r.body.order; assert.equal(order2.payment.status, 'pending');
    await M.Order.updateOne({ _id: order2._id }, { 'payment.razorpayOrderId': 'order_TEST1' });
    const verify = (sig, tok = custTok) => request(app).post('/api/v1/payments/razorpay/verify').set(H(tok))
      .send({ orderId: order2._id, razorpay_order_id: 'order_TEST1', razorpay_payment_id: 'pay_TEST1', razorpay_signature: sig });
    assert.equal((await verify('0'.repeat(64))).status, 400);
    assert.equal((await M.Order.findById(order2._id)).payment.status, 'pending');
    assert.equal((await verify(hmac('order_TEST1|pay_TEST1', 'key_secret_it'), cust2Tok)).status, 404); // someone else's order
    assert.equal((await verify(hmac('order_TEST1|pay_TEST1', 'key_secret_it'))).status, 200);
    assert.equal((await verify(hmac('order_TEST1|pay_TEST1', 'key_secret_it'))).status, 200); // safe to repeat
    const o = await M.Order.findById(order2._id);
    assert.equal(o.payment.status, 'paid'); assert.equal(o.payment.razorpayPaymentId, 'pay_TEST1');
  });

  test('webhook: amount mismatch ignored, correct amount paid, failure recorded', async () => {
    const mk = async () => {
      const r = await request(app).post('/api/v1/orders').set(H(custTok)).send({ address: addr, paymentMethod: 'online', items: [{ productId: prodC._id, qty: 1 }] });
      return r.body.order;
    };
    const send = (event, orderId, amount) => {
      const body = JSON.stringify({ event, payload: { payment: { entity: { id: 'pay_W', order_id: orderId, amount, currency: 'INR' } } } });
      return request(app).post('/api/v1/payments/razorpay/webhook').set('Content-Type', 'application/json')
        .set('x-razorpay-signature', hmac(body, 'whsec_it')).send(body);
    };
    const o3 = await mk(); await M.Order.updateOne({ _id: o3._id }, { 'payment.razorpayOrderId': 'order_W3' });
    assert.equal((await send('payment.captured', 'order_W3', 100)).status, 200);
    assert.equal((await M.Order.findById(o3._id)).payment.status, 'pending'); // wrong amount: not paid
    assert.equal((await send('payment.captured', 'order_W3', 300000)).status, 200);
    assert.equal((await M.Order.findById(o3._id)).payment.status, 'paid');
    const o4 = await mk(); await M.Order.updateOne({ _id: o4._id }, { 'payment.razorpayOrderId': 'order_W4' });
    await send('payment.failed', 'order_W4', 300000);
    assert.equal((await M.Order.findById(o4._id)).payment.status, 'failed');
  });

  test('expiry job cancels old unpaid online orders only, and releases stock', async () => {
    const before = (await M.Product.findById(prodC._id)).stock;
    const r = await request(app).post('/api/v1/orders').set(H(custTok)).send({ address: addr, paymentMethod: 'online', items: [{ productId: prodC._id, qty: 2 }] });
    const old = new Date(Date.now() - 60 * 60 * 1000);
    await db.query("update silk.orders set data=jsonb_set(data,'{createdAt}',to_jsonb($1::text))",[old.toISOString()]); // make everything look 1 hour old
    const n = await M.jobs.expireUnpaidOrders(30);
    const o = await M.Order.findById(r.body.order._id);
    assert.equal(o.status, 'Cancelled');
    assert.equal((await M.Order.findById(order2._id)).status, 'Processing'); // paid order untouched
    assert.ok(n >= 2); // the new unpaid order and the failed-payment order
    assert.equal((await M.Product.findById(prodC._id)).stock, before + 1); // new order took 2 and gave 2 back; the failed-payment order's 1 unit is released
  });

  test('password reset: valid token works once, expired/bad token rejected', async () => {
    assert.equal((await request(app).post('/api/v1/auth/forgot-password').send({ email: 'nobody@test.in' })).status, 200);
    assert.equal((await request(app).post('/api/v1/auth/forgot-password').send({ email: 'anita@test.in' })).status, 200);
    const token = crypto.randomBytes(32).toString('hex');
    await M.User.updateOne({ email: 'anita@test.in' }, { resetTokenHash: crypto.createHash('sha256').update(token).digest('hex'), resetTokenExpires: new Date(Date.now() + 60000) });
    assert.equal((await request(app).post('/api/v1/auth/reset-password').send({ token: 'a'.repeat(64), password: 'NewSilk123' })).status, 400);
    assert.equal((await request(app).post('/api/v1/auth/reset-password').send({ token, password: 'NewSilk123' })).status, 200);
    assert.equal((await request(app).post('/api/v1/auth/reset-password').send({ token, password: 'Another123' })).status, 400); // single use
    assert.equal((await request(app).post('/api/v1/auth/login').send({ email: 'anita@test.in', password: 'NewSilk123' })).status, 200);
    assert.equal((await request(app).post('/api/v1/auth/login').send({ email: 'anita@test.in', password: 'Silk12345' })).status, 401);
  });

  test('admin stats, customers list and wishlist/address endpoints', async () => {
    let r = await request(app).get('/api/v1/admin/stats').set(H(adminTok));
    assert.equal(r.status, 200); assert.ok(r.body.totalOrders >= 1); assert.equal(r.body.totalCustomers, 2);
    assert.equal((await request(app).get('/api/v1/admin/stats').set(H(custTok))).status, 403);
    r = await request(app).get('/api/v1/admin/customers').set(H(adminTok));
    assert.equal(r.body.customers.length, 2); assert.equal(r.body.customers[0].passwordHash, undefined);
    r = await request(app).post('/api/v1/users/me/addresses').set(H(custTok)).send({ line: '5 Gandhi Road', city: 'Madurai', state: 'Tamil Nadu', pin: '625001' });
    assert.equal(r.status, 201); assert.equal(r.body.addresses[0].isDefault, true);
    r = await request(app).post(`/api/v1/users/me/wishlist/${prodA._id}`).set(H(custTok));
    assert.equal(r.body.wishlist.length, 1);
    r = await request(app).post(`/api/v1/users/me/wishlist/${prodA._id}`).set(H(custTok));
    assert.equal(r.body.wishlist.length, 0);
  });
});
