import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { HttpError, asyncHandler, validate } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const addressSchema = z.object({
  line: z.string().trim().min(5).max(200), city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60), pin: z.string().regex(/^[1-9]\d{5}$/, 'Enter a 6-digit pincode'),
  isDefault: z.boolean().optional(),
});
const oid = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

router.patch('/me', validate(z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/).optional(),
}).strict()), asyncHandler(async (req, res) => {
  Object.assign(req.user, req.body);
  await req.user.save();
  res.json({ user: req.user });
}));

router.post('/me/addresses', validate(addressSchema), asyncHandler(async (req, res) => {
  const makeDefault = req.body.isDefault || req.user.addresses.length === 0;
  if (makeDefault) req.user.addresses.forEach((a) => { a.isDefault = false; });
  req.user.addresses.push({ ...req.body, isDefault: makeDefault });
  await req.user.save();
  res.status(201).json({ addresses: req.user.addresses });
}));

router.delete('/me/addresses/:id', asyncHandler(async (req, res) => {
  const a = req.user.addresses.find(x=>x._id===req.params.id);
  if (!a) throw new HttpError(404, 'Address not found');
  const wasDefault = a.isDefault;
  req.user.addresses.splice(req.user.addresses.indexOf(a),1);
  if (wasDefault && req.user.addresses[0]) req.user.addresses[0].isDefault = true;
  await req.user.save();
  res.json({ addresses: req.user.addresses });
}));

router.post('/me/wishlist/:productId', asyncHandler(async (req, res) => {
  oid.parse(req.params.productId);
  if (!(await Product.exists({ _id: req.params.productId, active: true }))) throw new HttpError(404, 'Product not found');
  const i = req.user.wishlist.findIndex((p) => p.toString() === req.params.productId);
  if (i >= 0) req.user.wishlist.splice(i, 1); else req.user.wishlist.push(req.params.productId);
  await req.user.save();
  res.json({ wishlist: req.user.wishlist });
}));

export default router;
