import { Router } from 'express';
import { z } from 'zod';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { HttpError, asyncHandler, slugify, validate } from '../utils/http.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const body = z.object({ name: z.string().trim().min(2).max(60) });

router.get('/', asyncHandler(async (_req, res) => res.json({ categories: await Category.find().sort('name') })));
router.post('/', requireAdmin, validate(body), asyncHandler(async (req, res) => {
  res.status(201).json({ category: await Category.create({ name: req.body.name, slug: slugify(req.body.name) }) });
}));
router.patch('/:id', requireAdmin, validate(body), asyncHandler(async (req, res) => {
  const c = await Category.findByIdAndUpdate(req.params.id, { name: req.body.name, slug: slugify(req.body.name) }, { returnDocument: 'after' });
  if (!c) throw new HttpError(404, 'Category not found');
  res.json({ category: c });
}));
router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  if (await Product.exists({ category: req.params.id })) throw new HttpError(409, 'Move or delete this category\'s products first');
  if (!(await Category.findByIdAndDelete(req.params.id))) throw new HttpError(404, 'Category not found');
  res.status(204).end();
}));
export default router;
