'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n-client';
import { MenuIcon } from './Icons';

export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey); return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <div className="md:hidden">
      <button aria-label={t.c.menu} aria-expanded={open} onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ivory"><MenuIcon /></button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t.c.menu}>
          <button aria-label={t.c.close} className="absolute inset-0 bg-charcoal/50" onClick={() => setOpen(false)} />
          <nav className="absolute inset-y-0 left-0 w-[75%] max-w-xs overflow-y-auto bg-white p-6 pt-16 shadow-xl">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3 h-11 w-11 text-2xl" aria-label={t.c.close}>×</button>
            {links.map((l) => <Link key={l.href + l.label} href={l.href} onClick={() => setOpen(false)} className="block border-b border-line py-3 font-medium">{l.label}</Link>)}
          </nav>
        </div>
      )}
    </div>
  );
}
