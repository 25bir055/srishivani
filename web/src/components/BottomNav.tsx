'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/lib/i18n-client';
import { useStore } from '@/lib/store';
import { BagIcon, GridIcon, HeartIcon, HomeIcon } from './Icons';

export function BottomNav() {
  const { t } = useI18n();
  const path = usePathname();
  const { totals, wishlist, ready } = useStore();
  const items = [
    { href: '/', label: t.c.home, icon: <HomeIcon />, n: 0 },
    { href: '/shop', label: t.c.shop, icon: <GridIcon />, n: 0 },
    { href: '/wishlist', label: t.c.wishlist, icon: <HeartIcon />, n: ready ? wishlist.length : 0 },
    { href: '/cart', label: t.c.bag, icon: <BagIcon />, n: ready ? totals.count : 0 },
  ];
  return (
    <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={path === i.href ? 'page' : undefined}
          className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center text-[11px] ${path === i.href ? 'text-plum' : 'text-muted'}`}>
          {i.icon}<span>{i.label}</span>
          {i.n > 0 && <span className="absolute right-[28%] top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-charcoal">{i.n}</span>}
        </Link>
      ))}
    </nav>
  );
}
