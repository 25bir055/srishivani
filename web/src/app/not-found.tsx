import Link from 'next/link';
import { getI18n } from '@/lib/i18n-server';

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="mb-3 text-3xl text-plum">{t.err.notFound}</h1><p className="mb-6 text-muted">{t.err.notFoundText}</p>
      <Link href="/" className="inline-block bg-plum px-8 py-3 text-[13px] font-semibold tracking-wider text-white">{t.err.goHome.toUpperCase()}</Link>
    </div>
  );
}
