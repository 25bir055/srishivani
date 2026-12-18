import { describe, expect, it } from 'vitest';
import { addItem, parseStoredCart, removeItem, setQty, totals, type CartItem } from '../src/lib/cartLogic';
import { discountPct, fill, formatPrice } from '../src/lib/format';
import { dictionaries } from '../src/i18n';
import { parseShopParams } from '../src/lib/shopParams';

const item = (o: Partial<CartItem> = {}): CartItem => ({ productId: 'p1', slug: 's', name: 'Saree', price: 1000, mrp: 1200, qty: 1, size: 'M', stock: 5, ...o });

describe('cart', () => {
  it('merges the same product, size and colour', () => {
    const c = addItem(addItem([], item()), item({ qty: 2 }));
    expect(c).toHaveLength(1); expect(c[0].qty).toBe(3);
  });
  it('keeps different sizes as separate lines', () => expect(addItem(addItem([], item()), item({ size: 'L' }))).toHaveLength(2));
  it('never exceeds stock or 10 per line', () => {
    expect(addItem([], item({ qty: 9, stock: 3 }))[0].qty).toBe(3);
    expect(addItem([item({ qty: 9, stock: 50 })], item({ qty: 5, stock: 50 }))[0].qty).toBe(10);
    expect(setQty([item()], item(), 99)[0].qty).toBe(5);
    expect(setQty([item()], item(), 0)[0].qty).toBe(1);
  });
  it('removes a line', () => expect(removeItem([item(), item({ size: 'L' })], item())).toHaveLength(1));
  it('applies the shipping rule', () => {
    expect(totals([item({ price: 1000, qty: 1 })])).toMatchObject({ subtotal: 1000, shipping: 99, total: 1099, savings: 200 });
    expect(totals([item({ price: 1000, qty: 2 })]).shipping).toBe(0);
    expect(totals([])).toMatchObject({ total: 0, shipping: 0, count: 0 });
  });
  it('drops malformed stored data', () => {
    expect(parseStoredCart('not json')).toEqual([]);
    expect(parseStoredCart('{"a":1}')).toEqual([]);
    expect(parseStoredCart(JSON.stringify([item(), { productId: 5 }, item({ qty: 99 }), item({ price: NaN as unknown as number })]))).toHaveLength(1);
    expect(parseStoredCart(null)).toEqual([]);
  });
});

describe('format', () => {
  it('formats rupees and discounts', () => {
    expect(formatPrice(12499)).toBe('₹12,499');
    expect(discountPct(1000, 1250)).toBe(20); expect(discountPct(1000, 1000)).toBe(0); expect(discountPct(1, 0)).toBe(0);
    expect(fill('{n} of {m}', { n: 1, m: 4 })).toBe('1 of 4');
  });
});

describe('shop query parsing', () => {
  it('accepts valid values', () => {
    const { query } = parseShopParams({ q: ' wedding ', category: 'sarees', sort: 'price_asc', range: 'u2', size: 'M', page: '2', flag: 'new' });
    expect(query).toMatchObject({ q: 'wedding', category: 'sarees', sort: 'price_asc', minPrice: 2500, maxPrice: 7000, size: 'M', page: 2, flag: 'new', limit: 12 });
  });
  it('ignores hostile or invalid values instead of passing them on', () => {
    const { query } = parseShopParams({ category: '../../etc', sort: 'drop table', range: '__proto__', size: '<script>', page: '-4', flag: 'x', q: 'a'.repeat(500) });
    expect(query).toMatchObject({ category: undefined, sort: 'newest', size: undefined, page: 1, flag: undefined });
    expect(query.minPrice).toBeUndefined(); expect(query.q).toHaveLength(80);
  });
});

describe('translations', () => {
  const keys = (o: unknown, p = ''): string[] => Array.isArray(o) ? [`${p}[${o.length}]`] : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => keys(v, `${p}.${k}`)) : [p];
  it('Tamil and Hindi have exactly the same keys and list lengths as English', () => {
    expect(keys(dictionaries.ta)).toEqual(keys(dictionaries.en)); expect(keys(dictionaries.hi)).toEqual(keys(dictionaries.en));
  });
  it('no translation is empty or left identical to English where it should differ', () => {
    const flat = (o: unknown): string[] => typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(flat) : [];
    for (const l of ['ta', 'hi'] as const) expect(flat(dictionaries[l]).every((s) => s.trim().length > 0)).toBe(true);
    expect(dictionaries.ta.hero.title).not.toBe(dictionaries.en.hero.title); expect(dictionaries.hi.nav.sarees).not.toBe(dictionaries.en.nav.sarees);
  });
  it('placeholders match across languages', () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const k of ['onlyLeft', 'off'] as const) for (const l of ['ta', 'hi'] as const) expect(ph(dictionaries[l].c[k])).toBe(ph(dictionaries.en.c[k]));
    for (const k of ['results', 'searchFor', 'page'] as const) for (const l of ['ta', 'hi'] as const) expect(ph(dictionaries[l].shop[k])).toBe(ph(dictionaries.en.shop[k]));
  });
});
