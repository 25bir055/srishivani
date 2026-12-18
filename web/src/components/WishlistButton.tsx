'use client';
import { useI18n } from '@/lib/i18n-client';
import { useStore } from '@/lib/store';
import { HeartIcon } from './Icons';

export function WishlistButton({ slug, className = '' }: { slug: string; className?: string }) {
  const { t } = useI18n();
  const { wishlist, toggleWish, notify, ready } = useStore();
  const on = ready && wishlist.includes(slug);
  return (
    <button type="button" aria-pressed={on} aria-label={t.c.wishlist}
      onClick={() => notify(toggleWish(slug) ? t.c.saved : t.c.removed)}
      className={`grid h-11 w-11 place-items-center rounded-full bg-white text-plum shadow-sm ${className}`}>
      <HeartIcon filled={on} size={19} />
    </button>
  );
}
