import type { Metadata } from 'next';
import { CartView } from '@/components/CartView';
import { getI18n } from '@/lib/i18n-server';

export const metadata: Metadata = { title: 'Shopping Bag' };
export default async function Cart() {
  const { t } = await getI18n();
  return <div className="mx-auto max-w-[1180px] px-4 py-8 md:px-6"><h1 className="mb-6 text-[30px] text-plum md:text-[40px]">{t.cart.title}</h1><CartView /></div>;
}
