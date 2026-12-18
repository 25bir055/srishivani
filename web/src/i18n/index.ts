import { en, type Dict } from './en';
import { ta } from './ta';
import { hi } from './hi';

export type Lang = 'en' | 'ta' | 'hi';
export const LANGS: { code: Lang; label: string }[] = [{ code: 'en', label: 'English' }, { code: 'ta', label: 'தமிழ்' }, { code: 'hi', label: 'हिन्दी' }];
export const dictionaries: Record<Lang, Dict> = { en, ta, hi };
export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'ta' || v === 'hi';
export type { Dict };
