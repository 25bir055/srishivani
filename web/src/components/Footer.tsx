import Link from 'next/link';
import { getI18n } from '@/lib/i18n-server';

export async function Footer() {
  const { t } = await getI18n();
  const col = 'mb-3 font-display text-lg text-gold';
  const a = 'hover:text-gold';
  return (
    <footer className="bg-charcoal px-4 pb-24 pt-14 text-sm text-[#cfc6c1] md:px-6 md:pb-10">
      <div className="mx-auto grid max-w-[1320px] gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div><div className="font-display text-xl font-bold tracking-[.14em] text-white">SHIVANI SILKS</div><p className="mt-3">{t.tagline}</p></div>
        <div><h2 className={col}>{t.footer.company}</h2><ul className="space-y-2"><li><Link className={a} href="/info/about">{t.footer.about}</Link></li><li><Link className={a} href="/info/faq">{t.footer.faq}</Link></li><li><Link className={a} href="/track">Track order</Link></li><li><Link className={a} href="/admin">Admin Portal</Link></li></ul></div>
        <div><h2 className={col}>{t.footer.policies}</h2><ul className="space-y-2"><li><Link className={a} href="/info/privacy">{t.footer.privacy}</Link></li><li><Link className={a} href="/info/terms">{t.footer.terms}</Link></li><li><Link className={a} href="/info/shipping-returns">{t.footer.shipping}</Link></li></ul></div>
        <div><h2 className={col}>{t.shop.category}</h2><ul className="space-y-2"><li><Link className={a} href="/shop?category=sarees">{t.nav.sarees}</Link></li><li><Link className={a} href="/shop?category=sudithar">{t.nav.sudithar}</Link></li><li><Link className={a} href="/shop?category=kids-wear">{t.nav.kids}</Link></li></ul></div>
      </div>
      <div className="mx-auto mt-9 max-w-[1320px] border-t border-[#443d3f] pt-5 text-[13px] text-muted">© {new Date().getFullYear()} SHIVANI SILKS. {t.footer.rights}</div>
    </footer>
  );
}
