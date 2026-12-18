import type { ShopQuery } from './api';

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
export const PRICE_RANGES = { u1: { maxPrice: 2499 }, u2: { minPrice: 2500, maxPrice: 7000 }, u3: { minPrice: 7001 } } as const;
export type RangeKey = keyof typeof PRICE_RANGES;
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '2-3Y', '4-5Y', '6-7Y', '8-9Y', 'Free size'];
const SORTS = ['newest', 'price_asc', 'price_desc', 'discount'] as const;

// Everything in the URL is untrusted: keep only values we recognise so a bad link never breaks the page.
export function parseShopParams(sp: SP) {
  const q = (one(sp.q) ?? '').trim().slice(0, 80);
  const category = /^[a-z0-9-]{1,60}$/.test(one(sp.category) ?? '') ? one(sp.category) : undefined;
  const size = SIZES.includes(one(sp.size) ?? '') ? one(sp.size) : undefined;
  const flag = one(sp.flag) === 'new' || one(sp.flag) === 'best' ? (one(sp.flag) as 'new' | 'best') : undefined;
  const sort = (SORTS as readonly string[]).includes(one(sp.sort) ?? '') ? (one(sp.sort) as ShopQuery['sort']) : 'newest';
  const rangeRaw = one(sp.range);
  const range = rangeRaw && rangeRaw in PRICE_RANGES ? (rangeRaw as RangeKey) : undefined;
  const pageN = Number(one(sp.page));
  const page = Number.isInteger(pageN) && pageN >= 1 && pageN <= 500 ? pageN : 1;
  const query: ShopQuery = { q: q || undefined, category, size, flag, sort, page, limit: 12, ...(range ? PRICE_RANGES[range] : {}) };
  return { query, view: { q, category, size, flag, sort, range, page } };
}

export function categoryLabel(slug: string, name: string, nav: { sarees: string; sudithar: string; kids: string }) {
  return slug === 'sarees' ? nav.sarees : slug === 'sudithar' ? nav.sudithar : slug === 'kids-wear' ? nav.kids : name;
}
