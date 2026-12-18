'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { addItem, parseStoredCart, removeItem, setQty, totals, type CartItem } from './cartLogic';

const CART_KEY = 'ss_cart';
const WL_KEY = 'ss_wishlist';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode: keep working in memory */ } };
const parseSlugs = (raw: string | null): string[] => {
  try { const d = JSON.parse(raw ?? '[]'); return Array.isArray(d) ? d.filter((s) => typeof s === 'string' && /^[a-z0-9-]{1,120}$/.test(s)).slice(0, 100) : []; } catch { return []; }
};

type Store = {
  ready: boolean; items: CartItem[]; totals: ReturnType<typeof totals>;
  add: (i: CartItem) => void; setQty: (k: Pick<CartItem, 'productId' | 'size' | 'colour'>, q: number) => void; remove: (k: Pick<CartItem, 'productId' | 'size' | 'colour'>) => void; clear: () => void;
  wishlist: string[]; toggleWish: (slug: string) => boolean; removeWish: (slug: string) => void;
  notify: (msg: string) => void;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('useStore outside StoreProvider'); return s; };

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Load after mount so server and first client render match (no hydration mismatch).
  useEffect(() => { setItems(parseStoredCart(read(CART_KEY))); setWishlist(parseSlugs(read(WL_KEY))); setReady(true); }, []);
  useEffect(() => { if (ready) write(CART_KEY, JSON.stringify(items)); }, [items, ready]);
  useEffect(() => { if (ready) write(WL_KEY, JSON.stringify(wishlist)); }, [wishlist, ready]);

  const notify = useCallback((msg: string) => {
    setToast(msg); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(''), 2200);
  }, []);
  const toggleWish = useCallback((slug: string) => {
    const has = wishlist.includes(slug);
    setWishlist(has ? wishlist.filter((s) => s !== slug) : [...wishlist, slug]);
    return !has;
  }, [wishlist]);

  const value = useMemo<Store>(() => ({
    ready, items, totals: totals(items),
    add: (i) => setItems((x) => addItem(x, i)), setQty: (k, q) => setItems((x) => setQty(x, k, q)),
    remove: (k) => setItems((x) => removeItem(x, k)), clear: () => setItems([]),
    wishlist, toggleWish, removeWish: (s) => setWishlist((w) => w.filter((x) => x !== s)), notify,
  }), [ready, items, wishlist, toggleWish, notify]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" className={`fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 rounded bg-charcoal px-5 py-2.5 text-sm text-white shadow-lg transition-opacity md:bottom-8 ${toast ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>{toast}</div>
    </Ctx.Provider>
  );
}
