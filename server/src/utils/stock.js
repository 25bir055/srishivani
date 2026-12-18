import { Product } from '../models/Product.js';

export async function restoreStock(items) {
  await Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));
}
