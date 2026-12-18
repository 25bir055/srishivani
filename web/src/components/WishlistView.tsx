'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getProduct } from '@/lib/api';
import { useI18n } from '@/lib/i18n-client';
import { useStore } from '@/lib/store';
import type { Product } from '@/lib/types';
import { ProductGrid } from './ProductCard';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

export function WishlistView() {
  const { t } = useI18n();
  const { wishlist, ready, removeWish } = useStore();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let live = true;
    setFailed(false);
    Promise.all(wishlist.map(async (slug) => {
      try {
        const r = await fetch(`${API}/api/v1/products/${encodeURIComponent(slug)}`);
        if (r.status === 404) { removeWish(slug); return null; }
        if (r.ok) {
          return ((await r.json()) as { product: Product }).product;
        }
      } catch {
        // Fallback to offline helper
      }
      return getProduct(slug);
    })).then((l) => live && setProducts(l.filter((p): p is Product => !!p))).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [ready, wishlist.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  if (failed) return <p role="alert" className="border border-line bg-white p-6">{t.wl.loadError}</p>;
  if (!ready || (wishlist.length > 0 && products === null)) return <div className="h-64 animate-pulse bg-white/60" aria-busy="true" />;
  if (!wishlist.length || !products?.length) return (
    <div className="border border-dashed border-line bg-white px-5 py-16 text-center">
      <h2 className="text-2xl text-plum">{t.wl.empty}</h2><p className="mt-2 text-muted">{t.wl.emptyHelp}</p>
      <Link href="/shop" className="mt-6 inline-block bg-plum px-8 py-3 text-[13px] font-semibold tracking-[.12em] text-white">{t.c.continueShopping}</Link>
    </div>
  );
  return <ProductGrid products={products} />;
}
