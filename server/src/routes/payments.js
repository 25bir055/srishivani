import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { Order } from '../models/Order.js';
import { HttpError, asyncHandler, validate } from '../utils/http.js';
import { checkoutAuth, requireAuth } from '../middleware/auth.js';
import { createRazorpayOrder, requireRazorpayKeys, verifyCheckoutSignature, verifyWebhookSignature } from '../utils/razorpay.js';

const router = Router();
const oid = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');
const paise = (order) => Math.round(order.total * 100);

async function ownOnlineOrder(req, id) {
  const o = await Order.findById(id);
  if (!o || o.user.toString() !== req.user.id) throw new HttpError(404, 'Order not found');
  if (o.payment.method !== 'online') throw new HttpError(400, 'This order is not an online-payment order');
  return o;
}

// Atomic and idempotent: only flips orders that are not already paid.
async function markPaid(orderId, razorpayOrderId, paymentId) {
  const o = await Order.findOneAndUpdate(
    { _id: orderId, 'payment.razorpayOrderId': razorpayOrderId, 'payment.status': { $ne: 'paid' } },
    { $set: { 'payment.status': 'paid', 'payment.razorpayPaymentId': paymentId } },
    { returnDocument: 'after' },
  );
  if (o?.status === 'Cancelled') {
    // Money arrived for an order that had already expired. A person must refund it in the Razorpay dashboard.
    console.warn(`[PAYMENT NEEDS REVIEW] order ${o.orderNo} was cancelled but payment ${paymentId} was captured`);
  }
  return o;
}

// 1) Create (or reuse) the Razorpay order. The amount always comes from our database.
router.post('/razorpay/order', checkoutAuth, validate(z.object({ orderId: oid })), asyncHandler(async (req, res) => {
  const { keyId } = requireRazorpayKeys();
  const o = await ownOnlineOrder(req, req.body.orderId);
  if (o.status === 'Cancelled') throw new HttpError(409, 'This order was cancelled');
  if (o.payment.status === 'paid') throw new HttpError(409, 'This order is already paid');
  if (!o.payment.razorpayOrderId) {
    const rp = await createRazorpayOrder({ amountPaise: paise(o), receipt: o.orderNo, notes: { orderId: o.id } });
    o.payment.razorpayOrderId = rp.id;
  }
  o.payment.status = 'pending'; // allows retry after a failed attempt
  await o.save();
  // Only the public key id is returned; the key secret never leaves the server.
  res.json({ keyId, razorpayOrderId: o.payment.razorpayOrderId, amount: paise(o), currency: 'INR', orderNo: o.orderNo });
}));

// 2) The browser reports success; we verify the signature on the server before believing it.
router.post('/razorpay/verify', checkoutAuth, validate(z.object({
  orderId: oid,
  razorpay_order_id: z.string().max(64), razorpay_payment_id: z.string().max(64), razorpay_signature: z.string().max(128),
})), asyncHandler(async (req, res) => {
  const { keySecret } = requireRazorpayKeys();
  const b = req.body;
  const o = await ownOnlineOrder(req, b.orderId);
  if (!o.payment.razorpayOrderId || o.payment.razorpayOrderId !== b.razorpay_order_id) throw new HttpError(400, 'Payment does not match this order');
  if (!verifyCheckoutSignature(b.razorpay_order_id, b.razorpay_payment_id, b.razorpay_signature, keySecret)) {
    throw new HttpError(400, 'Payment verification failed');
  }
  const updated = (await markPaid(o.id, b.razorpay_order_id, b.razorpay_payment_id)) || o; // already paid = fine (idempotent)
  res.json({ order: updated });
}));

// 3) Webhook: the reliable path (works even if the customer closes the tab). No login; the signature is the credential.
router.post('/razorpay/webhook', asyncHandler(async (req, res) => {
  if (!env.RAZORPAY_WEBHOOK_SECRET) throw new HttpError(503, 'Webhook not configured');
  if (!verifyWebhookSignature(req.rawBody, req.get('x-razorpay-signature'), env.RAZORPAY_WEBHOOK_SECRET)) {
    throw new HttpError(401, 'Invalid signature');
  }
  const event = req.body?.event;
  const pay = req.body?.payload?.payment?.entity;
  if (pay?.order_id && (event === 'payment.captured' || event === 'order.paid' || event === 'payment.failed')) {
    const o = await Order.findOne({ 'payment.razorpayOrderId': pay.order_id });
    if (o) {
      if (event === 'payment.failed') {
        if (o.payment.status === 'pending') { o.payment.status = 'failed'; await o.save(); }
      } else if (pay.amount === paise(o) && pay.currency === 'INR') {
        await markPaid(o.id, pay.order_id, pay.id);
      } else {
        console.error(`[PAYMENT NEEDS REVIEW] amount mismatch on order ${o.orderNo}: got ${pay.amount}, expected ${paise(o)}`);
      }
    }
  }
  res.json({ received: true }); // always 200 for valid signatures so Razorpay does not retry endlessly
}));

export default router;
