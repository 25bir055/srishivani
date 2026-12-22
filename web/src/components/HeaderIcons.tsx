'use client';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { useI18n } from '@/lib/i18n-client';
import { BagIcon, HeartIcon, UserIcon } from './Icons';

const Badge = ({ n }: { n: number }) => (n > 0 ? <span className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-charcoal">{n}</span> : null);

export function HeaderIcons() {
  const { t } = useI18n();
  const { wishlist, totals, ready } = useStore();
  const cls = 'relative grid h-11 w-11 place-items-center rounded-full hover:bg-ivory';
  return (
    <>
      <Link href="/account" aria-label="Account" className={cls} title="My Account"><UserIcon /></Link>
      <Link href="/wishlist" aria-label={t.c.wishlist} className={cls} title="Wishlist"><HeartIcon /><Badge n={ready ? wishlist.length : 0} /></Link>
      <Link href="/cart" aria-label={t.c.bag} className={cls} title="Cart"><BagIcon /><Badge n={ready ? totals.count : 0} /></Link>
    </>
  );
}
