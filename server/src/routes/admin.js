import { Router } from 'express';
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { HttpError, asyncHandler } from '../utils/http.js';
import { requireAdmin } from '../middleware/auth.js';

import {query} from '../config/db.js';
const router = Router();
router.use(requireAdmin);

router.get('/stats', asyncHandler(async (_req, res) => {
  const since = new Date(); since.setMonth(since.getMonth() - 11, 1); since.setHours(0, 0, 0, 0);
  const [totals] = await query(`select sum((data->>'total')::numeric)::float8 sales,count(*)::int orders from silk.orders where data->>'status'<>'Cancelled'`);
  const monthly = await query(`select substring(data->>'createdAt',1,4)::int as year, substring(data->>'createdAt',6,2)::int as month,
    sum((data->>'total')::numeric)::float8 revenue,count(*)::int orders from silk.orders
    where data->>'status'<>'Cancelled' and data->>'createdAt'>=$1 group by 1,2 order by 1,2`,[since.toISOString()]);
  res.json({
    totalSales: totals?.sales || 0, totalOrders: totals?.orders || 0,
    totalCustomers: await User.countDocuments({ role: 'customer' }),
    lowStock: await Product.countDocuments({ active: true, stock: { $lt: 10 } }),
    monthly: monthly,
  });
}));

router.get('/customers', asyncHandler(async (_req, res) => {
  const customers = await User.find({ role: 'customer' }).select('name email phone createdAt').sort('-createdAt').limit(500);
  res.json({ customers });
}));

// The browser uploads straight to Cloudinary using this signature; the API secret never leaves the server.
router.post('/uploads/sign', asyncHandler(async (_req, res) => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) throw new HttpError(503, 'Image uploads are not configured');
  const timestamp = Math.floor(Date.now() / 1000), folder = 'shivani-silks/products';
  const signature = crypto.createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`).digest('hex');
  res.json({ cloudName: env.CLOUDINARY_CLOUD_NAME, apiKey: env.CLOUDINARY_API_KEY, timestamp, folder, signature });
}));
export default router;
