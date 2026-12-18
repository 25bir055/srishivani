// Cancels online orders that were never paid and puts their stock back.
// Schedule every ~10 minutes: `npm run expire-orders`

import { fileURLToPath } from 'node:url';
import { connectDb, disconnect } from '../config/db.js';
import { Order } from '../models/Order.js';
import { restoreStock } from '../utils/stock.js';

export async function expireUnpaidOrders(maxAgeMin = 30) {
  const cutoff = new Date(Date.now() - maxAgeMin * 60 * 1000);
  const stale = await Order.find({ 'payment.method': 'online', 'payment.status': { $in: ['pending', 'failed'] }, status: 'Processing', createdAt: { $lt: cutoff } }).select('_id');
  let n = 0;
  for (const { _id } of stale) {
    // The filter re-checks "still unpaid", so an order paid a moment ago is never cancelled.
    const o = await Order.findOneAndUpdate(
      { _id, status: 'Processing', 'payment.status': { $in: ['pending', 'failed'] } }, { status: 'Cancelled' }, { returnDocument: 'after' });
    if (o) { await restoreStock(o.items); n++; }
  }
  return n;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await connectDb();
  console.log(`Cancelled ${await expireUnpaidOrders(30)} unpaid order(s) older than 30 minutes.`);
  await disconnect();
}
