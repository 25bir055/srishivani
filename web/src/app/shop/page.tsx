import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductGrid } from '@/components/ProductCard';
import { getProducts, getCategories } from '@/lib/api';
import { fill } from '@/lib/format';
import { getI18n } from '@/lib/i18n-server';
import { parseShopParams } from '@/lib/shopParams';

export const metadata: Metadata = { title: 'Shop' };

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getI18n();
  const { query, view } = parseShopParams(await searchParams);
  const [list, categories] = await Promise.all([
    getProducts(query),
    getCategories().catch(() => [])
  ]);

  const href = (over: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const cur: Record<string, string | number | undefined> = { q: view.q, category: view.category, size: view.size, flag: view.flag, range: view.range, sort: view.sort === 'newest' ? undefined : view.sort, ...over };
    Object.entries(cur).forEach(([k, v]) => { if (v !== undefined && v !== '' && !(k === 'page' && v === 1)) p.set(k, String(v)); });
    const s = p.toString();
    return s ? `/shop?${s}` : '/shop';
  };

  const getPageTitle = () => {
    if (view.q) return fill(t.shop.searchFor, { q: view.q });
    if (view.category) {
      if (view.category === 'sarees') return t.nav.sarees;
      if (view.category === 'sudithar') return t.nav.sudithar;
      if (view.category === 'kids-wear') return t.nav.kids;
      const found = categories?.find(c => c.slug === view.category);
      if (found) return found.name;
      return view.category.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
    if (view.flag === 'new') return t.nav.newArrivals;
    if (view.flag === 'best') return t.nav.bestSellers;
    if (view.sort === 'discount') return t.nav.offers;
    return t.shop.all;
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 md:px-6">
      <h1 className="mb-1 text-[30px] font-serif text-plum md:text-[40px]">{getPageTitle()}</h1>
      <p role="status" className="mb-6 text-sm text-muted">{fill(t.shop.results, { n: list.total })}</p>

      <div>
        {list.items.length ? <ProductGrid products={list.items} /> : (
          <div className="border border-dashed border-line bg-white px-5 py-16 text-center">
            <h2 className="text-2xl text-plum">{t.shop.none}</h2>
            <p className="mt-2 text-muted">{t.shop.noneHelp}</p>
            <Link href="/shop" className="mt-5 inline-block bg-plum px-7 py-3 text-[13px] font-semibold tracking-wider text-white">
              {t.shop.clear.toUpperCase()}
            </Link>
          </div>
        )}
        {list.pages > 1 && (
          <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-4 text-sm">
            {list.page > 1 ? <Link href={href({ page: list.page - 1 })} className="border border-line bg-white px-4 py-2.5">{t.shop.prev}</Link> : <span />}
            <span className="text-muted">{fill(t.shop.page, { n: list.page, m: list.pages })}</span>
            {list.page < list.pages ? <Link href={href({ page: list.page + 1 })} className="border border-line bg-white px-4 py-2.5">{t.shop.next}</Link> : <span />}
          </nav>
        )}
      </div>
    </div>
  );
}
