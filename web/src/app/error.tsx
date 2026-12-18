'use client';
import { useI18n } from '@/lib/i18n-client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="mb-3 text-3xl text-plum">{t.err.title}</h1><p className="mb-6 text-muted">{t.err.text}</p>
      <button onClick={reset} className="min-h-12 bg-plum px-8 text-[13px] font-semibold tracking-wider text-white">{t.err.retry.toUpperCase()}</button>
    </div>
  );
}
