import type { Category, Product, ProductList, Review } from './types';

// Server-side calls use API_URL (private). The browser-side base is NEXT_PUBLIC_API_URL (see clientApi).
const BASE = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const SAREE_IMAGES = [
  { url: '/images/products/soft-silk-wedding-saree/soft-silk-1.jpg' },
  { url: '/images/products/soft-silk-wedding-saree/soft-silk-2.jpg' },
  { url: '/images/products/soft-silk-wedding-saree/soft-silk-3.jpg' },
  { url: '/images/products/soft-silk-wedding-saree/soft-silk-4.jpg' },
];

const BLUE_TUSSAR_IMAGES = [
  { url: '/images/products/royal-blue-tussar-silk-saree/tussar-1.jpg' },
  { url: '/images/products/royal-blue-tussar-silk-saree/tussar-2.jpg' },
  { url: '/images/products/royal-blue-tussar-silk-saree/tussar-3.jpg' },
  { url: '/images/products/royal-blue-tussar-silk-saree/tussar-4.jpg' },
];

const FALLBACK_CATEGORIES: Category[] = [
  { _id: 'cat1', name: 'Sarees', slug: 'sarees' },
  { _id: 'cat2', name: 'Sudithar', slug: 'sudithar' },
  { _id: 'cat3', name: 'Kids Wear', slug: 'kids-wear' },
];

import grey from './grey.json';
import photoMap from './photos.json';
const photos:Record<string,Product['images']> = photoMap;
import semiTaar from './semi-taar.json';
const FALLBACK_PRODUCTS: Product[] = [
  { ...grey, _id:'preview-grey', category:FALLBACK_CATEGORIES[0] },
  { ...semiTaar, _id: 'preview-semi-taar', category: FALLBACK_CATEGORIES[0] },
  {
    _id: 'prod1',
    name: 'Royal Peach Floral Print Saree',
    slug: 'soft-silk-wedding-saree',
    category: { _id: 'cat1', name: 'Sarees', slug: 'sarees' },
    description: 'Exquisite Jute Silk saree in Mustard Orange featuring traditional woven zari patterns and lightweight drape.',
    price: 999,
    mrp: 1400,
    stock: 6,
    sizes: ['Free size'],
    colours: [{ name: 'Mustard Orange', hex: '#E27D27' }],
    images: SAREE_IMAGES,
    isNewArrival: true,
    isBestSeller: true,
    ratingAvg: 4.8,
    ratingCount: 24,
  },
  {
    _id: 'prod2',
    name: 'Royal Kanchivaram Zari Silk Saree',
    slug: 'royal-kanchivaram-zari-silk-saree',
    category: { _id: 'cat1', name: 'Sarees', slug: 'sarees' },
    description: 'Exquisite handwoven Kanchivaram pure silk saree featuring intricate gold zari brocade work on rich jewel-toned mulberry silk.',
    price: 14999,
    mrp: 21999,
    stock: 10,
    sizes: ['Free size'],
    colours: [{ name: 'Deep Maroon', hex: '#54283B' }, { name: 'Antique Gold', hex: '#D7A96E' }],
    images: [],
    isNewArrival: true,
    isBestSeller: true,
    ratingAvg: 4.8,
    ratingCount: 24,
  },
  {
    _id: 'prod3',
    name: 'Royal Blue tussar silk Saree',
    slug: 'banarasi-katan-silk-festive-saree',
    category: { _id: 'cat1', name: 'Sarees', slug: 'sarees' },
    description: 'Elegant Semi Tussar silk saree in Sky Blue with intricate golden zari motifs and traditional border.',
    price: 1899,
    mrp: 2600,
    stock: 15,
    sizes: ['Free size'],
    colours: [{ name: 'Sky Blue', hex: '#7097BB' }],
    images: BLUE_TUSSAR_IMAGES,
    isNewArrival: true,
    isBestSeller: true,
    ratingAvg: 4.8,
    ratingCount: 18,
  },
  {
    _id: 'prod4',
    name: 'Designer Embroidered Sudithar Material',
    slug: 'designer-embroidered-sudithar-material',
    category: { _id: 'cat2', name: 'Sudithar', slug: 'sudithar' },
    description: 'Unstitched premium georgette sudithar material with delicate thread work and matching dupatta.',
    price: 4599,
    mrp: 6999,
    stock: 25,
    sizes: ['Unstitched'],
    colours: [{ name: 'Blush Pink', hex: '#E8C48D' }],
    images: [],
    isNewArrival: false,
    isBestSeller: true,
    ratingAvg: 4.7,
    ratingCount: 31,
  },
];

for(const p of FALLBACK_PRODUCTS) if(!p.images.length) p.images=photos[p.slug] || [];
async function get<T>(path: string, init?: RequestInit & { next?: { revalidate?: number } }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/v1${path}`, { signal: AbortSignal.timeout(4000), ...init });
    if (res.ok) {
      const data = await res.json();
      const attach = (p:Product) => {
        if(p && !p.images?.length) p.images=photos[p.slug] || [];
      };
      if(data.product) attach(data.product);
      if(data.items) data.items.forEach(attach);
      return data as Promise<T>;
    }
  } catch {
    // API offline fallback
  }

  if (path.startsWith('/products/')) {
    const slug = path.split('/')[2];
    const found = FALLBACK_PRODUCTS.find(p => p.slug === slug);
    const product = found || {
      ...FALLBACK_PRODUCTS[2],
      _id: `prod-${slug}`,
      slug,
      name: decodeURIComponent(slug).replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      images: [],
    };
    return { product } as unknown as T;
  }
  if (path.startsWith('/products')) {
    const url = new URL(`http://localhost${path}`);
    const cat = url.searchParams.get('category');
    const flag = url.searchParams.get('flag');
    const q = url.searchParams.get('q')?.toLowerCase();

    let filtered = [...FALLBACK_PRODUCTS];
    if (cat) {
      filtered = filtered.filter(p => {
        const pCatSlug = typeof p.category === 'object' ? p.category.slug : p.category;
        return pCatSlug === cat;
      });
    }
    if (flag === 'new') filtered = filtered.filter(p => p.isNewArrival);
    if (flag === 'best') filtered = filtered.filter(p => p.isBestSeller);
    if (q) filtered = filtered.filter(p => p.name.toLowerCase().includes(q));

    return { items: filtered, total: filtered.length, page: 1, pages: 1 } as unknown as T;
  }
  if (path.startsWith('/categories')) {
    return { categories: FALLBACK_CATEGORIES } as unknown as T;
  }
  if (path.includes('/preview-')) return {reviews: []} as unknown as T;
  if (path.startsWith('/reviews/')) {
    return { reviews: [{ _id: 'rev1', rating: 5, text: 'Absolutely stunning saree and premium quality fabric!', user: { name: 'Priya S.' }, createdAt: new Date().toISOString() }] } as unknown as T;
  }
  throw new ApiError(0, 'The store is temporarily unavailable');
}

export type ShopQuery = {
  q?: string; category?: string; minPrice?: number; maxPrice?: number; size?: string;
  flag?: 'new' | 'best'; sort?: 'newest' | 'price_asc' | 'price_desc' | 'discount'; page?: number; limit?: number;
};

export const toQueryString = (q: ShopQuery) => {
  const p = new URLSearchParams();
  Object.entries(q).forEach(([k, v]) => { if (v !== undefined && v !== '') p.set(k, String(v)); });
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const getProducts = (q: ShopQuery = {}) =>
  get<ProductList>(`/products${toQueryString(q)}`, { next: { revalidate: 30 } });

export async function getProduct(slug: string): Promise<Product | null> {
  try {
    // Fresh on every request so stock is accurate.
    return (await get<{ product: Product }>(`/products/${encodeURIComponent(slug)}`, { cache: 'no-store' })).product;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}
export const getCategories = () => get<{ categories: Category[] }>('/categories', { next: { revalidate: 300 } }).then((r) => r.categories);
export const getReviews = (productId: string) =>
  get<{ reviews: Review[] }>(`/reviews/product/${productId}`, { next: { revalidate: 60 } }).then((r) => r.reviews);
