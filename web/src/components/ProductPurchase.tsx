'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { fill } from '@/lib/format';
import { MAX_QTY } from '@/lib/cartLogic';
import { useI18n } from '@/lib/i18n-client';
import { useStore } from '@/lib/store';
import type { Product } from '@/lib/types';
import { WishlistButton } from './WishlistButton';

export function ProductPurchase({ product }: { product: Product }) {
  const { t } = useI18n();
  const { add, notify } = useStore();
  const router = useRouter();
  const [size, setSize] = useState<string | undefined>(product.sizes?.[0] ?? 'Free size');
  const [colour, setColour] = useState<string | undefined>(product.colours?.[0]?.name);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const out = product.stock === 0;
  const safeStock = typeof product.stock === 'number' && Number.isFinite(product.stock) ? product.stock : 10;
  const maxQty = Math.min(MAX_QTY, safeStock);

  const handleAddToBag = (e: React.MouseEvent) => {
    e.preventDefault();
    if (out) return;
    const selectedSize = size || product.sizes?.[0] || 'Free size';
    setError('');
    add({
      productId: product._id || product.slug,
      slug: product.slug,
      name: product.name,
      price: product.price,
      mrp: product.mrp || product.price,
      qty: Math.max(1, qty),
      size: selectedSize,
      colour: colour || product.colours?.[0]?.name,
      stock: safeStock,
    });
    notify(t.c.added);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    if (out) return;
    handleAddToBag(e);
    router.push('/cart');
  };

  const opt = (on: boolean) => `min-h-11 min-w-12 border px-3 ${on ? 'border-plum bg-plum text-white' : 'border-line bg-white'}`;

  return (
    <div>
      {product.sizes && product.sizes.length > 0 && (
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-semibold">{t.c.size}</legend>
          <div className="flex flex-wrap gap-2.5">
            {product.sizes.map((s) => <button key={s} type="button" aria-pressed={size === s} onClick={() => { setSize(s); setError(''); }} className={opt(size === s)}>{s === 'Free size' ? t.c.freeSize : s}</button>)}
          </div>
          <p role="alert" className="mt-1 min-h-5 text-sm text-[#a3262a]">{error}</p>
        </fieldset>
      )}
      {product.colours && product.colours.length > 0 && (
        <fieldset className="mt-4">
          <legend className="mb-2 text-sm font-semibold">{t.c.colour}: {colour}</legend>
          <div className="flex gap-2.5">
            {product.colours.map((c) => <button key={c.name} type="button" aria-label={c.name} aria-pressed={colour === c.name} onClick={() => setColour(c.name)}
              style={{ background: c.hex }} className={`h-10 w-10 rounded-full border-2 border-white ${colour === c.name ? 'ring-2 ring-plum' : 'ring-1 ring-line'}`} />)}
          </div>
        </fieldset>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <div>
          <div className="mb-2 text-sm font-semibold">{t.c.quantity}</div>
          <div className="inline-flex border border-line bg-white">
            <button type="button" aria-label="−" disabled={qty <= 1 || out} onClick={() => setQty(qty - 1)} className="h-11 w-11 text-xl disabled:opacity-40">−</button>
            <span aria-live="polite" className="grid w-11 place-items-center">{out ? 0 : qty}</span>
            <button type="button" aria-label="+" disabled={qty >= maxQty || out} onClick={() => setQty(qty + 1)} className="h-11 w-11 text-xl disabled:opacity-40">+</button>
          </div>
        </div>
        <p className={`mt-6 text-sm font-medium ${out ? 'text-[#a3262a]' : safeStock < 10 ? 'text-[#b45a1c]' : 'text-[#2f7a4d]'}`}>
          {out ? t.c.outOfStock : safeStock < 10 ? fill(t.c.onlyLeft, { n: safeStock }) : t.c.inStock}
        </p>
      </div>
      <div className="my-6 flex flex-wrap gap-3">
        <button type="button" disabled={out} onClick={handleAddToBag} className="min-h-12 min-w-36 flex-1 bg-plum px-6 text-[13px] font-semibold tracking-[.12em] text-white disabled:opacity-40">{t.c.addToBag}</button>
        <button type="button" disabled={out} onClick={handleBuyNow} className="min-h-12 min-w-36 flex-1 bg-gold px-6 text-[13px] font-semibold tracking-[.12em] text-charcoal disabled:opacity-40">{t.c.buyNow}</button>
        <WishlistButton slug={product.slug} className="border border-line" />
      </div>
    </div>
  );
}
