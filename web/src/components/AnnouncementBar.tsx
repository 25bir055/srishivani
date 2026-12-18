'use client';
import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n-client';

export function AnnouncementBar() {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI((x) => x + 1), 4500); return () => clearInterval(id); }, []);
  return <div className="min-h-[38px] bg-plum px-3 py-2 text-center text-[13px] text-ivory">{t.announce[i % t.announce.length]}</div>;
}
