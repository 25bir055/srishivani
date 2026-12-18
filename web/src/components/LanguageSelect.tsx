'use client';
import { useRouter } from 'next/navigation';
import { LANGS } from '@/i18n';
import { useI18n } from '@/lib/i18n-client';

export function LanguageSelect() {
  const { lang, t } = useI18n();
  const router = useRouter();
  return (
    <select
      aria-label={t.c.language} value={lang}
      onChange={(e) => { document.cookie = `lang=${e.target.value}; path=/; max-age=31536000; samesite=lax`; router.refresh(); }}
      className="rounded-full border border-line bg-white px-3 py-2 text-sm"
    >
      {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
    </select>
  );
}
