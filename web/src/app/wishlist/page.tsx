import type { Metadata } from 'next';
import { WishlistView } from '@/components/WishlistView';
import { getI18n } from '@/lib/i18n-server';

export const metadata: Metadata = { title: 'Wishlist' };
export default async function Wishlist() {
  const { t } = await getI18n();
  return <div className="mx-auto max-w-[1320px] px-4 py-8 md:px-6"><h1 className="mb-6 text-[30px] text-plum md:text-[40px]">{t.wl.title}</h1><WishlistView /></div>;
}
