import Image from 'next/image';
import { placeholderBackground } from '@/lib/format';
import type { Product } from '@/lib/types';

export function ProductImage({ product, sizes, priority = false, variant = 0 }: { product: Pick<Product, 'name' | 'slug' | 'images'>; sizes: string; priority?: boolean; variant?: number }) {
  const img = product.images[variant] ?? (variant === 0 ? product.images[0] : undefined);
  if (img) return <Image src={img.url} alt={product.name} fill sizes={sizes} priority={priority} unoptimized className={['grey-handloom-saree','semi-taar-sky-blue'].includes(product.slug) && priority ? 'object-contain' : 'object-cover'} />;
  return <div role="img" aria-label={product.name} className="absolute inset-0" style={{ background: placeholderBackground(`${product.slug}${variant}`) }} />;
}
