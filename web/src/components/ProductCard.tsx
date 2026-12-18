'use client';
import Link from 'next/link';
import { discountPct, fill, formatPrice } from '@/lib/format';
import { useI18n } from '@/lib/i18n-client';
import { useStore } from '@/lib/store';
import type { Category, Product } from '@/lib/types';
import { ProductImage } from './ProductImage';
import { WishlistButton } from './WishlistButton';

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { t } = useI18n();
  const { add, notify } = useStore();
  const off = discountPct(product.price, product.mrp);
  const cat = typeof product.category === 'string' ? '' : (product.category as Category).name;
  const out = product.stock === 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (out) return;
    const safeStock = typeof product.stock === 'number' && Number.isFinite(product.stock) ? product.stock : 10;
    add({
      productId: product._id || product.slug,
      slug: product.slug,
      name: product.name,
      price: product.price,
      mrp: product.mrp || product.price,
      qty: 1,
      size: product.sizes?.[0] || 'Free size',
      colour: product.colours?.[0]?.name,
      stock: safeStock,
    });
    notify(t.c.added);
  };

  return (
    <article className="relative flex flex-col justify-between border border-line bg-white">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden">
          <ProductImage product={product} priority={priority} sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw" />
          {off > 0 && <span className="absolute left-3 top-3 bg-plum px-2.5 py-0.5 text-xs font-medium text-white">{fill(t.c.off, { n: off })}</span>}
          {product.stock === 0 && <span className="absolute inset-x-0 bottom-0 bg-charcoal/80 py-1 text-center text-xs text-white">{t.c.outOfStock}</span>}
        </div>
        <div className="px-4 pb-2 pt-3">
          {cat && <div className="text-xs text-muted">{cat}</div>}
          <h3 className="font-body text-[15px] font-medium leading-snug">{product.name}</h3>
          <p className="mt-1.5 font-semibold text-plum">{formatPrice(product.price)}{off > 0 && <s className="ml-2 text-[13px] font-normal text-muted">{formatPrice(product.mrp)}</s>}</p>
        </div>
      </Link>
      <div className="px-4 pb-3 pt-1">
        <button type="button" disabled={out} onClick={handleQuickAdd} className="w-full bg-plum/90 py-2 text-xs font-semibold tracking-wider text-white hover:bg-plum disabled:opacity-40">{out ? t.c.outOfStock : t.c.addToBag}</button>
      </div>
      <WishlistButton slug={product.slug} className="absolute right-2 top-2" />
    </article>
  );
}

export const ProductGrid = ({ products }: { products: Product[] }) => (
  <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{products.map((p, i) => <ProductCard key={p._id} product={p} priority={i < 2} />)}</div>
);
