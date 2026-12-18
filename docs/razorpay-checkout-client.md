# Razorpay checkout: website/app side (used when the Next.js site is built)

Flow for an **online** order:
1. `POST /api/v1/orders` with `paymentMethod: "online"` → returns `order` (stock is reserved, payment `pending`).
2. `POST /api/v1/payments/razorpay/order` `{ orderId }` → `{ keyId, razorpayOrderId, amount, currency }`.
3. Open Razorpay Checkout with those values (card, UPI and net banking are entered in Razorpay's window; your code never sees card data).
4. In the `handler` callback, send the three returned values to `POST /api/v1/payments/razorpay/verify` along with `orderId`. Show "Payment successful" **only** when this call returns 200.
5. Webhook (`payment.captured`) also marks the order paid, so it still works if the customer closes the tab.

```ts
// Load once: <script src="https://checkout.razorpay.com/v1/checkout.js" async />
async function payOnline(orderId: string, token: string) {
  const api = (p: string, body: object) =>
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1${p}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    }).then(async (r) => { if (!r.ok) throw new Error((await r.json()).error); return r.json(); });

  const rp = await api('/payments/razorpay/order', { orderId });
  const checkout = new (window as any).Razorpay({
    key: rp.keyId, amount: rp.amount, currency: rp.currency, order_id: rp.razorpayOrderId,
    name: 'SHIVANI SILKS', description: `Order ${rp.orderNo}`, theme: { color: '#54283B' },
    handler: async (res: any) => {
      await api('/payments/razorpay/verify', { orderId, ...res }); // razorpay_order_id, razorpay_payment_id, razorpay_signature
      // now redirect to the order confirmation page
    },
    modal: { ondismiss: () => { /* keep the order pending; offer "Try again" */ } },
  });
  checkout.on('payment.failed', () => { /* show a friendly error and allow retry */ });
  checkout.open();
}
```

## Razorpay dashboard setup (test mode first)
1. Settings → API Keys → generate **Test** keys → put `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` in `server/.env`.
2. Settings → Webhooks → URL `https://<your-api-domain>/api/v1/payments/razorpay/webhook`, events `payment.captured`, `payment.failed` (and `order.paid`), set a secret → `RAZORPAY_WEBHOOK_SECRET`.
   For local testing, expose your server with a tunnel (e.g. ngrok) and use that URL.
3. Test with Razorpay's test cards/UPI from their docs. Switch to Live keys only after a full test pass and KYC approval.
