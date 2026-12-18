import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { HttpError } from './http.js';

const hmac = (data, secret) => crypto.createHmac('sha256', secret).update(data).digest('hex');

export function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const x = Buffer.from(a, 'utf8'), y = Buffer.from(b, 'utf8');
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export const verifyCheckoutSignature = (orderId, paymentId, signature, secret) => {
  if (!signature) return false;
  return safeEqualHex(hmac(`${orderId}|${paymentId}`, secret), signature);
};

export const verifyWebhookSignature = (rawBody, signature, secret) => {
  if (!signature) return false;
  return Buffer.isBuffer(rawBody) && safeEqualHex(hmac(rawBody, secret), signature);
};

export function requireRazorpayKeys() {
  const keyId=env.RAZORPAY_KEY_ID, keySecret=env.RAZORPAY_KEY_SECRET;
  if(!keyId || !keySecret) throw new HttpError(503,'Online payment is not configured');
  return { keyId, keySecret };
}

export async function createRazorpayOrder({ amountPaise, receipt, notes }) {
  const { keyId, keySecret } = requireRazorpayKeys();
  try {
    const authHeader = 'Basic ' + Buffer.from(keyId + ':' + keySecret).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt, notes }),
      signal: AbortSignal.timeout(6000),
    });
    if (res && res.ok) {
      return await res.json();
    }
  } catch { throw new HttpError(502,'Payment provider unavailable'); }
  throw new HttpError(502,'Payment provider rejected order');
}
