import { Router } from 'express';
import { z } from 'zod';
import { Review } from '../models/Review.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { HttpError, asyncHandler, validate } from '../utils/http.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

import {query} from '../config/db.js';
const router = Router();

async function refreshRating(productId) {
  const [s]=await query(`select avg((data->>'rating')::int)::float8 avg,count(*)::int n from silk.reviews where data->>'product'=$1 and data->>'approved'='true'`,[productId]);
  await Product.updateOne({ _id: productId }, { ratingAvg: s ? Math.round(s.avg * 10) / 10 : 0, ratingCount: s?.n || 0 });
}

router.get('/product/:productId', asyncHandler(async (req, res) =>
  res.json({ reviews: await Review.find({ product: req.params.productId, approved: true }).populate('user', 'name').sort('-createdAt') })));

router.post('/product/:productId', requireAuth, validate(z.object({
  rating: z.number().int().min(1).max(5), text: z.string().trim().min(5).max(1000),
})), asyncHandler(async (req, res) => {
  // Only customers who bought the product (and were not cancelled) can review it.
  const bought = await Order.exists({ user: req.user._id, 'items.product': req.params.productId, status: { $ne: 'Cancelled' } });
  if (!bought) throw new HttpError(403, 'Only customers who bought this product can review it');
  const r = await Review.create({ ...req.body, product: req.params.productId, user: req.user._id });
  res.status(201).json({ review: r, message: 'Thanks! Your review will appear after approval.' });
}));

router.get('/', requireAdmin, asyncHandler(async (_req, res) =>
  res.json({ reviews: await Review.find().populate('user', 'name').populate('product', 'name').sort('-createdAt').limit(200) })));
router.patch('/:id/approve', requireAdmin, asyncHandler(async (req, res) => {
  const r = await Review.findByIdAndUpdate(req.params.id, { approved: true }, { returnDocument: 'after' });
  if (!r) throw new HttpError(404, 'Review not found');
  await refreshRating(r.product);
  res.json({ review: r });
}));
router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const r = await Review.findByIdAndDelete(req.params.id);
  if (!r) throw new HttpError(404, 'Review not found');
  await refreshRating(r.product);
  res.status(204).end();
}));
export default router;
