import { Router } from 'express';
import { z } from 'zod';
import { Coupon } from '../models/Coupon.js';
import { HttpError, asyncHandler, validate } from '../utils/http.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
const body = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,12}$/, '3–12 letters or digits'),
  pct: z.number().int().min(1).max(90),
  minOrder: z.number().min(0).default(0),
  expiresAt: z.coerce.date().optional(),
  active: z.boolean().default(true),
});

export async function findValidCoupon(code, subtotal) {
  const c = await Coupon.findOne({ code: String(code).toUpperCase(), active: true });
  if (!c || (c.expiresAt && c.expiresAt < new Date())) throw new HttpError(400, 'Invalid or expired coupon');
  if (subtotal < c.minOrder) throw new HttpError(400, `Coupon needs a minimum order of ₹${c.minOrder}`);
  return c;
}

router.post('/validate', requireAuth, validate(z.object({ code: z.string().trim().max(20), subtotal: z.number().min(0) })),
  asyncHandler(async (req, res) => {
    const c = await findValidCoupon(req.body.code, req.body.subtotal);
    res.json({ code: c.code, pct: c.pct, discount: Math.round((req.body.subtotal * c.pct) / 100) });
  }));
router.get('/', requireAdmin, asyncHandler(async (_req, res) => res.json({ coupons: await Coupon.find().sort('-createdAt') })));
router.post('/', requireAdmin, validate(body), asyncHandler(async (req, res) => res.status(201).json({ coupon: await Coupon.create(req.body) })));
router.patch('/:id', requireAdmin, validate(body.partial()), asyncHandler(async (req, res) => {
  const c = await Coupon.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after', runValidators: true });
  if (!c) throw new HttpError(404, 'Coupon not found');
  res.json({ coupon: c });
}));
router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  if (!(await Coupon.findByIdAndDelete(req.params.id))) throw new HttpError(404, 'Coupon not found');
  res.status(204).end();
}));
export default router;
