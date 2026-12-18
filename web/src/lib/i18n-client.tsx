'use client';
import { createContext, useContext } from 'react';
import { dictionaries, type Dict, type Lang } from '@/i18n';

const Ctx = createContext<{ lang: Lang; t: Dict }>({ lang: 'en', t: dictionaries.en });
export const I18nProvider = ({ lang, children }: { lang: Lang; children: React.ReactNode }) => (
  <Ctx.Provider value={{ lang, t: dictionaries[lang] }}>{children}</Ctx.Provider>
);
export const useI18n = () => useContext(Ctx);
