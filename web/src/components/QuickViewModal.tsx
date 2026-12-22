'use client';

import { useState } from 'react';
import type { Product } from '@/lib/types';
import { formatPrice } from '@/lib/format';
import { useStore } from '@/lib/store';

export default function QuickViewModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const { add } = useStore();
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || 'Free size');
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    add({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      mrp: product.mrp,
      qty: 1,
      size: selectedSize,
      colour: product.colours?.[0]?.name,
      stock: product.stock
    });
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-900/60 p-4">
      <div className="w-full max-w-xl bg-white border border-stone-200 rounded-xl p-6 shadow-2xl relative space-y-4 text-sm">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-800 font-bold text-lg"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-6 items-start">
          <div className="aspect-[3/4] bg-stone-100 rounded-lg overflow-hidden flex items-center justify-center">
            {product.images?.[0]?.url ? (
              <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs text-stone-400 font-serif">SHIVANI SILKS</span>
            )}
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-plum">{product.name}</h2>
            <p className="text-xs text-stone-600 line-clamp-2">{product.description}</p>

            <div className="flex items-baseline space-x-2">
              <span className="text-lg font-bold text-plum">{formatPrice(product.price)}</span>
              {product.mrp > product.price && (
                <s className="text-xs text-stone-400">{formatPrice(product.mrp)}</s>
              )}
            </div>

            {product.sizes?.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Select Size:</label>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map(s => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`px-3 py-1 text-xs rounded border ${selectedSize === s ? 'bg-plum text-white border-plum' : 'bg-white border-stone-300 text-stone-700'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="w-full bg-plum text-white py-2.5 rounded font-bold text-xs tracking-wider hover:bg-plum/90 disabled:opacity-50"
              >
                {product.stock <= 0 ? 'OUT OF STOCK' : added ? '✓ ADDED TO BAG' : 'ADD TO BAG'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
