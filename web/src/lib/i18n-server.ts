import { cookies } from 'next/headers';
import { dictionaries, isLang, type Lang } from '@/i18n';

// Server components read the visitor's language from a cookie so pages render translated on first paint.
export async function getI18n() {
  const v = (await cookies()).get('lang')?.value;
  const lang: Lang = isLang(v) ? v : 'en';
  return { lang, t: dictionaries[lang] };
}
