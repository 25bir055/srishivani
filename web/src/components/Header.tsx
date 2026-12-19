import Link from 'next/link';
import { getI18n } from '@/lib/i18n-server';
import { AnnouncementBar } from './AnnouncementBar';
import { HeaderIcons } from './HeaderIcons';
import { LanguageSelect } from './LanguageSelect';
import { MobileMenu } from './MobileMenu';
import { SearchIcon } from './Icons';

export async function Header() {
  const { t } = await getI18n();
  const links = [
    { href: '/', label: t.nav.home }, { href: '/shop?category=sarees', label: t.nav.sarees }, { href: '/shop?category=sudithar', label: t.nav.sudithar },
    { href: '/shop?category=kids-wear', label: t.nav.kids }, { href: '/shop?flag=new', label: t.nav.newArrivals }, { href: '/shop?flag=best', label: t.nav.bestSellers },
    { href: '/shop?sort=discount', label: t.nav.offers }, { href: '/custom-saree', label: 'Custom Saree' }, {href:'/track',label:'Track order'},
  ];
  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center gap-3 px-4 py-3 md:gap-5 md:px-6">
          <MobileMenu links={links} />
          <Link href="/" className="mr-auto font-display text-xl font-bold leading-none tracking-[.14em] text-plum md:mr-0 md:text-2xl">
            SHIVANI SILKS<small className="mt-1 hidden font-body text-[9px] font-medium tracking-[.2em] text-gold md:block">{t.tagline.toUpperCase()}</small>
          </Link>
          <form action="/shop" role="search" className="mx-auto hidden max-w-[520px] flex-1 overflow-hidden rounded-full border border-line bg-ivory md:flex">
            <input name="q" aria-label={t.c.search} placeholder={t.c.searchPlaceholder} maxLength={80} className="min-w-0 flex-1 bg-transparent px-5 py-2.5 text-sm outline-none" />
            <button className="bg-plum px-5 text-white" aria-label={t.c.search}><SearchIcon /></button>
          </form>
          <div className="flex items-center gap-1"><HeaderIcons /><LanguageSelect /></div>
        </div>
        <form action="/shop" role="search" className="mx-4 mb-3 flex overflow-hidden rounded-full border border-line bg-ivory md:hidden">
          <input name="q" aria-label={t.c.search} placeholder={t.c.searchPlaceholder} maxLength={80} className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm outline-none" />
          <button className="bg-plum px-4 text-white" aria-label={t.c.search}><SearchIcon /></button>
        </form>
        <nav aria-label="Main" className="hidden border-t border-line md:block">
          <ul className="mx-auto flex max-w-[1320px] justify-center gap-9 px-6">
            {links.map((l) => <li key={l.label}><Link href={l.href} className="block border-b-2 border-transparent py-3 text-sm font-medium hover:border-gold hover:text-plum">{l.label}</Link></li>)}
          </ul>
        </nav>
      </header>
    </>
  );
}
