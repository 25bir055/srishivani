'use client';
import { useState } from 'react';
import type { Product } from '@/lib/types';
import { ProductImage } from './ProductImage';

export function Gallery({ product }: { product: Pick<Product, 'name' | 'slug' | 'images'> }) {
  const count = product.images.length || 1; // placeholder variants until real photos exist
  const [i, setI] = useState(0);
  return (
    <div className="grid gap-3 md:grid-cols-[76px_1fr]">
      <div className="order-2 flex gap-2.5 md:order-1 md:flex-col">
        {Array.from({ length: count }, (_, n) => (
          <button key={n} type="button" aria-label={`${product.name} ${n + 1}`} aria-pressed={i === n} onClick={() => setI(n)}
            className={`relative aspect-[3/4] w-16 shrink-0 overflow-hidden border-2 md:w-full ${i === n ? 'border-plum' : 'border-transparent'}`}>
            <ProductImage product={product} variant={n} sizes="76px" />
          </button>
        ))}
      </div>
      <div className={['grey-handloom-saree','semi-taar-sky-blue'].includes(product.slug) ? 'relative order-1 aspect-square overflow-hidden md:order-2' : 'relative order-1 aspect-[3/4] overflow-hidden md:order-2'}><ProductImage product={product} variant={i} sizes="(max-width: 768px) 100vw, 50vw" priority /></div>
    </div>
  );
}
