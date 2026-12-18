import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductGrid } from '@/components/ProductCard';
import { getCategories, getProducts } from '@/lib/api';
import { fill } from '@/lib/format';
import { getI18n } from '@/lib/i18n-server';
import { categoryLabel, parseShopParams, SIZES } from '@/lib/shopParams';

export const metadata: Metadata = { title: 'Shop' };

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getI18n();
  const { query, view } = parseShopParams(await searchParams);
  const [list, categories] = await Promise.all([getProducts(query), getCategories().catch(() => [])]);

  const href = (over: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const cur: Record<string, string | number | undefined> = { q: view.q, category: view.category, size: view.size, flag: view.flag, range: view.range, sort: view.sort === 'newest' ? undefined : view.sort, ...over };
    Object.entries(cur).forEach(([k, v]) => { if (v !== undefined && v !== '' && !(k === 'page' && v === 1)) p.set(k, String(v)); });
    const s = p.toString();
    return s ? `/shop?${s}` : '/shop';
  };
  const radio = 'accent-plum h-[17px] w-[17px]';
  const filters = (
    <form action="/shop" className="space-y-5 border border-line bg-white p-5">
      {view.q && <input type="hidden" name="q" value={view.q} />}
      {view.flag && <input type="hidden" name="flag" value={view.flag} />}
      <fieldset><legend className="mb-2 text-sm font-semibold">{t.shop.category}</legend>
        <label className="flex min-h-8 items-center gap-2 text-sm"><input className={radio} type="radio" name="category" value="" defaultChecked={!view.category} />{t.shop.all}</label>
        {categories.map((c) => <label key={c._id} className="flex min-h-8 items-center gap-2 text-sm"><input className={radio} type="radio" name="category" value={c.slug} defaultChecked={view.category === c.slug} />{categoryLabel(c.slug, c.name, t.nav)}</label>)}
      </fieldset>
      <fieldset><legend className="mb-2 text-sm font-semibold">{t.shop.price}</legend>
        <label className="flex min-h-8 items-center gap-2 text-sm"><input className={radio} type="radio" name="range" value="" defaultChecked={!view.range} />{t.shop.all}</label>
        {(['u1', 'u2', 'u3'] as const).map((k) => <label key={k} className="flex min-h-8 items-center gap-2 text-sm"><input className={radio} type="radio" name="range" value={k} defaultChecked={view.range === k} />{t.shop[k]}</label>)}
      </fieldset>
      <fieldset><legend className="mb-2 text-sm font-semibold">{t.shop.size}</legend>
        <select name="size" defaultValue={view.size ?? ''} className="w-full rounded border border-line bg-white px-3 py-2 text-sm"><option value="">{t.shop.all}</option>{SIZES.map((s) => <option key={s}>{s}</option>)}</select>
      </fieldset>
      <fieldset><legend className="mb-2 text-sm font-semibold">{t.shop.sortBy}</legend>
        <select name="sort" defaultValue={view.sort} className="w-full rounded border border-line bg-white px-3 py-2 text-sm">
          <option value="newest">{t.shop.newest}</option><option value="price_asc">{t.shop.priceAsc}</option><option value="price_desc">{t.shop.priceDesc}</option><option value="discount">{t.shop.discount}</option>
        </select>
      </fieldset>
      <div className="flex items-center gap-4"><button className="min-h-11 bg-plum px-6 text-[13px] font-semibold tracking-wider text-white">{t.shop.apply.toUpperCase()}</button><Link href="/shop" className="text-sm text-plum underline">{t.shop.clear}</Link></div>
    </form>
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 md:px-6">
      <h1 className="mb-1 text-[30px] text-plum md:text-[40px]">{view.q ? fill(t.shop.searchFor, { q: view.q }) : t.shop.all}</h1>
      <p role="status" className="mb-6 text-sm text-muted">{fill(t.shop.results, { n: list.total })}</p>
      <div className="grid gap-8 md:grid-cols-[250px_1fr]">
        <aside><details className="md:hidden"><summary className="min-h-11 cursor-pointer border border-line bg-white px-4 py-2.5 font-medium">{t.shop.filters}</summary><div className="mt-2">{filters}</div></details><div className="hidden md:block">{filters}</div></aside>
        <div>
          {list.items.length ? <ProductGrid products={list.items} /> : (
            <div className="border border-dashed border-line bg-white px-5 py-16 text-center"><h2 className="text-2xl text-plum">{t.shop.none}</h2><p className="mt-2 text-muted">{t.shop.noneHelp}</p><Link href="/shop" className="mt-5 inline-block bg-plum px-7 py-3 text-[13px] font-semibold tracking-wider text-white">{t.shop.clear.toUpperCase()}</Link></div>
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
    </div>
  );
}
