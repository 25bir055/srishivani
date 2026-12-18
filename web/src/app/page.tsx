import Link from 'next/link';
import { ProductGrid } from '@/components/ProductCard';
import { LockIcon, ReturnIcon, SupportIcon, TruckIcon } from '@/components/Icons';
import { getProducts } from '@/lib/api';
import { getI18n } from '@/lib/i18n-server';
import type { ProductList } from '@/lib/types';

type Result = PromiseSettledResult<ProductList>;

function Section({ title, href, result, error, viewAll, tone }: { title: string; href: string; result: Result; error: string; viewAll: string; tone?: 'white' }) {
  if (result.status === 'fulfilled' && result.value.items.length === 0) return null;
  return (
    <section className={`px-4 py-14 md:px-6 md:py-[72px] ${tone === 'white' ? 'bg-white' : ''}`}>
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-[28px] text-plum md:text-[40px]">{title}</h2>
          <Link href={href} className="border-b border-gold text-sm font-medium text-plum">{viewAll}</Link>
        </div>
        {result.status === 'fulfilled' ? <ProductGrid products={result.value.items} /> : <p role="alert" className="border border-line bg-white p-6">{error}</p>}
      </div>
    </section>
  );
}

export default async function Home() {
  const { t } = await getI18n();
  const [trending, fresh, best] = await Promise.allSettled([
    getProducts({ sort: 'discount', limit: 4 }), getProducts({ flag: 'new', limit: 4 }), getProducts({ flag: 'best', limit: 4 }),
  ]);
  const cats = [
    { href: '/shop?category=sarees', title: t.nav.sarees, sub: t.home.sareesSub, bg: 'repeating-linear-gradient(135deg,#54283B 0 18px,#6a3249 18px 36px)' },
    { href: '/shop?category=sudithar', title: t.nav.sudithar, sub: t.home.sudithar, bg: 'linear-gradient(160deg,#8a4a62,#D7A96E)' },
    { href: '/shop?category=kids-wear', title: t.nav.kids, sub: t.home.kidsSub, bg: 'radial-gradient(circle at 30% 30%,#e8c48d,#a76a4b 70%)' },
  ];
  const occ = [
    { href: '/shop?q=wedding', label: t.home.wedding, cls: 'bg-gradient-to-br from-plum to-[#7b3a56] text-white' },
    { href: '/shop?q=festive', label: t.home.festive, cls: 'bg-gradient-to-br from-[#b8884e] to-gold text-charcoal' },
    { href: '/shop?q=cotton', label: t.home.everyday, cls: 'bg-gradient-to-br from-[#3d3436] to-charcoal text-white' },
  ];
  const whyIcons = [<LockIcon key="l" />, <TruckIcon key="t" />, <ReturnIcon key="r" />, <SupportIcon key="s" />];
  return (
    <>
      <section className="overflow-hidden bg-plum text-ivory">
        <div className="mx-auto grid max-w-[1320px] items-center gap-8 px-4 py-10 md:min-h-[560px] md:grid-cols-[1.05fr_1fr] md:gap-10 md:px-6">
          <div>
            <h1 className="mb-5 text-[44px] text-white md:text-[72px] lg:text-[84px]">{t.hero.title}</h1>
            <p className="mb-8 max-w-[440px] text-[17px] text-[#E9DCCB]">{t.hero.text}</p>
            <Link href="/shop" className="inline-block min-h-12 bg-gold px-9 py-3.5 text-[13px] font-semibold tracking-[.14em] text-charcoal hover:bg-[#e6bb82]">{t.c.shopCollection}</Link>
          </div>
          {/* Stylised drape artwork; swap for real campaign photography. */}
          <div aria-hidden="true" className="relative my-4 h-[300px] md:h-[500px]">
            <div className="absolute bottom-0 left-[2%] h-[88%] w-[44%] rounded-t-[200px] border border-gold/50" style={{ background: 'repeating-linear-gradient(115deg,#7a3552 0 14px,#6b2d47 14px 28px)' }} />
            <div className="absolute bottom-0 left-[30%] z-[2] h-full w-[44%] rounded-t-[200px] border border-gold/50 bg-gradient-to-b from-gold to-[#b8884e]"><div className="absolute inset-3.5 rounded-t-[190px] border border-plum/40" /></div>
            <div className="absolute bottom-0 right-0 z-[3] h-[72%] w-[36%] rounded-t-[200px] border border-gold/50" style={{ background: 'repeating-linear-gradient(0deg,#F8F2E9 0 10px,#efe3d0 10px 20px)' }} />
          </div>
        </div>
      </section>

      <section className="px-4 py-14 md:px-6 md:py-[72px]">
        <div className="mx-auto max-w-[1320px]">
          <h2 className="mb-8 text-[28px] text-plum md:text-[40px]">{t.home.shopByCategory}</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {cats.map((c) => (
              <Link key={c.href} href={c.href} className="group relative flex aspect-video items-end overflow-hidden p-6 text-white md:aspect-[4/5]">
                <span aria-hidden="true" className="absolute inset-0 transition-transform duration-500 group-hover:scale-105" style={{ background: c.bg }} />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-charcoal/70 to-transparent" />
                <span className="relative"><span className="block font-display text-[28px] font-semibold">{c.title}</span><span className="block text-[13px] text-[#f0e2d0]">{c.sub}</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Section tone="white" title={t.home.trending} href="/shop?sort=discount" result={trending} error={t.home.loadError} viewAll={t.c.viewAll} />
      <Section title={t.home.newArrivals} href="/shop?flag=new" result={fresh} error={t.home.loadError} viewAll={t.c.viewAll} />

      <section className="bg-white px-4 py-14 md:px-6 md:py-[72px]">
        <div className="mx-auto max-w-[1320px]">
          <h2 className="mb-8 text-[28px] text-plum md:text-[40px]">{t.home.shopByOccasion}</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {occ.map((o) => <Link key={o.href} href={o.href} className={`flex min-h-[240px] items-end border border-gold/40 p-7 ${o.cls}`}><span className="font-display text-[26px] font-semibold">{o.label}</span></Link>)}
          </div>
        </div>
      </section>

      <section className="bg-charcoal px-4 py-14 text-ivory md:px-6">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-6">
          <div><h2 className="mb-2 text-[30px] text-gold md:text-5xl">{t.home.promoTitle}</h2><p className="text-[#d8cdc4]">{t.home.promoText}</p></div>
          <Link href="/shop?sort=discount" className="inline-block min-h-12 bg-gold px-9 py-3.5 text-[13px] font-semibold tracking-[.14em] text-charcoal">{t.c.shopCollection}</Link>
        </div>
      </section>

      <Section title={t.home.bestSellers} href="/shop?flag=best" result={best} error={t.home.loadError} viewAll={t.c.viewAll} />

      <section className="bg-white px-4 py-14 md:px-6 md:py-[72px]">
        <div className="mx-auto max-w-[1320px]">
          <h2 className="mb-8 text-[28px] text-plum md:text-[40px]">{t.home.whyUs}</h2>
          <div className="grid grid-cols-2 gap-3 text-center md:grid-cols-4 md:gap-6">
            {t.home.why.map((w, i) => (
              <div key={w.t} className="border border-line px-4 py-7 text-plum"><div className="mb-2 flex justify-center">{whyIcons[i]}</div><h3 className="font-body text-base font-semibold text-charcoal">{w.t}</h3><p className="text-[13px] text-muted">{w.d}</p></div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
