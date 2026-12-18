import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { HttpError, asyncHandler, escapeRegex, slugify, validate } from '../utils/http.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const oid = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');
const num = z.coerce.number().min(0);

const listQuery = z.object({
  q: z.string().trim().max(80).optional(),
  category: z.string().trim().max(60).optional(), // category slug
  minPrice: num.optional(), maxPrice: num.optional(),
  size: z.string().trim().max(10).optional(),
  flag: z.enum(['new', 'best']).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'discount']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

router.get('/', validate(listQuery, 'query'), asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, size, flag, sort, page, limit } = req.query;
  const filter = { active: true };
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (category) {
    const c = await Category.findOne({ slug: category });
    filter.category = c ? c._id : null;
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }
  if (size) filter.sizes = size;
  if (flag === 'new') filter.isNewArrival = true;
  if (flag === 'best') filter.isBestSeller = true;
  const sorts = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, discount: { createdAt: -1 } };
  let items = await Product.find(filter).populate('category', 'name slug').sort(sorts[sort])
    .skip(sort === 'discount' ? 0 : (page - 1) * limit).limit(sort === 'discount' ? 500 : limit);
  const total = await Product.countDocuments(filter);
  if (sort === 'discount') {
    items = items.sort((a, b) => (1 - b.price / b.mrp) - (1 - a.price / a.mrp)).slice((page - 1) * limit, page * limit);
  }
  res.json({ items, page, pages: Math.ceil(total / limit), total });
}));

router.get('/:slug', asyncHandler(async (req, res) => {
  const p = await Product.findOne({ slug: req.params.slug, active: true }).populate('category', 'name slug');
  if (!p) throw new HttpError(404, 'Product not found');
  res.json({ product: p });
}));

const image = z.object({
  url: z.string().url().refine((u) => u.startsWith('https://res.cloudinary.com/'), 'Images must be hosted on Cloudinary'),
  publicId: z.string().max(200).optional(),
});
const productBase = z.object({
  name: z.string().trim().min(2).max(140),
  category: oid,
  description: z.string().trim().max(4000).default(''),
  price: z.number().min(0), mrp: z.number().min(0), stock: z.number().int().min(0),
  sizes: z.array(z.string().trim().max(10)).max(12).default([]),
  colours: z.array(z.object({ name: z.string().trim().max(30), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) })).max(12).default([]),
  images: z.array(image).max(8).default([]),
  isNewArrival: z.boolean().default(false), isBestSeller: z.boolean().default(false), active: z.boolean().default(true),
});
const productBody = productBase.refine((d) => d.price <= d.mrp, { message: 'Price cannot exceed MRP', path: ['price'] });

router.post('/', requireAdmin, validate(productBody), asyncHandler(async (req, res) => {
  if (!(await Category.exists({ _id: req.body.category }))) throw new HttpError(400, 'Category does not exist');
  const slug = `${slugify(req.body.name)}-${crypto.randomBytes(3).toString('hex')}`;
  res.status(201).json({ product: await Product.create({ ...req.body, slug }) });
}));

router.patch('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) throw new HttpError(404, 'Product not found');
  const parsed=productBase.partial().parse(req.body);
  // Zod applies defaults even on partial objects. Keep unedited gallery and variant fields.
  p.set(Object.fromEntries(Object.entries(parsed).filter(([key])=>Object.hasOwn(req.body,key))));
  await p.save(); // runs the price <= mrp check against the merged values
  res.json({ product: p });
}));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  // Soft delete keeps old orders readable.
  const p = await Product.findByIdAndUpdate(req.params.id, { active: false });
  if (!p) throw new HttpError(404, 'Product not found');
  res.status(204).end();
}));
export default router;
