// Pure cart rules (unit-tested). Display only: the server recalculates every price when an order is placed.
export type CartItem = { productId: string; slug: string; name: string; price: number; mrp: number; qty: number; size?: string; colour?: string; stock: number };
export const MAX_QTY = 10;
export const FREE_SHIPPING_FROM = 1999;
export const SHIPPING_FEE = 99;

const same = (a: CartItem, b: Pick<CartItem, 'productId' | 'size' | 'colour'>) =>
  a.productId === b.productId && a.size === b.size && a.colour === b.colour;
const cap = (qty: number, stock?: number) => {
  const s = typeof stock === 'number' && Number.isFinite(stock) ? stock : 10;
  return Math.max(1, Math.min(qty, MAX_QTY, Math.max(s, 1)));
};

export function addItem(items: CartItem[], item: CartItem): CartItem[] {
  const i = items.findIndex((x) => same(x, item));
  if (i < 0) return [...items, { ...item, qty: cap(item.qty, item.stock) }];
  return items.map((x, j) => (j === i ? { ...x, stock: item.stock, qty: cap(x.qty + item.qty, item.stock) } : x));
}
export const setQty = (items: CartItem[], key: Pick<CartItem, 'productId' | 'size' | 'colour'>, qty: number) =>
  items.map((x) => (same(x, key) ? { ...x, qty: cap(qty, x.stock) } : x));
export const removeItem = (items: CartItem[], key: Pick<CartItem, 'productId' | 'size' | 'colour'>) => items.filter((x) => !same(x, key));

export function totals(items: CartItem[]) {
  const subtotal = items.reduce((a, x) => a + x.price * x.qty, 0);
  const mrp = items.reduce((a, x) => a + (x.mrp || x.price) * x.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  return { count: items.reduce((a, x) => a + x.qty, 0), subtotal, savings: Math.max(0, mrp - subtotal), shipping, total: subtotal + shipping };
}

// Reads untrusted data from localStorage; anything malformed is dropped.
export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter((x): x is CartItem =>
        Boolean(
          x &&
          typeof x.productId === 'string' &&
          typeof x.slug === 'string' &&
          typeof x.name === 'string' &&
          Number.isFinite(x.price) &&
          Number.isInteger(x.qty) &&
          x.qty >= 1 &&
          x.qty <= MAX_QTY &&
          (x.mrp === undefined || Number.isFinite(x.mrp)) &&
          (x.stock === undefined || Number.isFinite(x.stock))
        )
      )
      .map((x) => ({
        ...x,
        mrp: Number.isFinite(x.mrp) ? x.mrp : x.price,
        stock: typeof x.stock === 'number' && Number.isFinite(x.stock) ? x.stock : 10,
      }));
  } catch { return []; }
}
