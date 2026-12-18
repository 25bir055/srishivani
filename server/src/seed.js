import {addSemiTaar} from './catalogue.js';
import bcrypt from 'bcryptjs';

import { connectDb, disconnect } from './config/db.js';
import { Category } from './models/Category.js';
import { Product } from './models/Product.js';
import { Coupon } from './models/Coupon.js';
import { User } from './models/User.js';
import { slugify } from './utils/http.js';

const { SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env;
if (!SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD || SEED_ADMIN_PASSWORD.length < 10) {
  console.error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (10+ characters) in .env before seeding.');
  process.exit(1);
}
await connectDb();
const cats = {};
for (const name of ['Sarees', 'Sudithar', 'Kids Wear']) {
  cats[name] = await Category.findOneAndUpdate({ name }, { name, slug: slugify(name) }, { upsert: true, returnDocument: 'after' });
}
const demo = [
  ['Kanchipuram Silk Saree', 'Sarees', 12499, 15999, 3, ['Free size'], true, true],
  ['Banarasi Brocade Saree', 'Sarees', 8999, 10999, 14, ['Free size'], false, true],
  ['Embroidered Anarkali Sudithar', 'Sudithar', 3299, 4199, 22, ['S', 'M', 'L', 'XL'], true, false],
  ['Cotton Printed Salwar Suit', 'Sudithar', 1899, 2399, 40, ['S', 'M', 'L', 'XL', 'XXL'], false, true],
  ['Kids Pattu Pavadai', 'Kids Wear', 2199, 2799, 9, ['2-3Y', '4-5Y', '6-7Y', '8-9Y'], true, true],
  ['Kids Festive Kurta Set', 'Kids Wear', 1799, 2299, 18, ['2-3Y', '4-5Y', '6-7Y'], true, false],
  ['Soft Silk Wedding Saree', 'Sarees', 6999, 8999, 6, ['Free size'], true, false],
  ['Georgette Palazzo Suit', 'Sudithar', 2799, 3499, 27, ['S', 'M', 'L', 'XL'], false, false],
];
for (const [name, cat, price, mrp, stock, sizes, isNewArrival, isBestSeller] of demo) {
  await Product.findOneAndUpdate({ slug: slugify(name) }, { name, slug: slugify(name), category: cats[cat]._id, price, mrp, stock, sizes, isNewArrival, isBestSeller }, { upsert: true });
}
await Coupon.findOneAndUpdate({ code: 'SILK10' }, { code: 'SILK10', pct: 10 }, { upsert: true });
await User.findOneAndUpdate({ email: SEED_ADMIN_EMAIL.toLowerCase() },
  { name: 'Store Admin', email: SEED_ADMIN_EMAIL.toLowerCase(), passwordHash: await bcrypt.hash(SEED_ADMIN_PASSWORD, 12), role: 'admin' }, { upsert: true });
console.log('Seeded categories, 8 products, coupon SILK10 and the admin account.');
await addSemiTaar();
await disconnect();
