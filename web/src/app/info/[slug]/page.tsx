import { notFound } from 'next/navigation';
import { getI18n } from '@/lib/i18n-server';

// DRAFT copy so every footer link works. Replace with reviewed text (and Tamil/Hindi versions) before launch.
const PAGES: Record<string, { title: string; body: string[] }> = {
  about: { title: 'About Us', body: ['SHIVANI SILKS brings together sarees, sudithar and kids wear for every generation, with a love for traditional Indian craft and a modern shopping experience.', 'Elegance in Every Thread.'] },
  faq: { title: 'FAQs', body: ['How much is shipping? Orders above ₹1,999 ship free across India; below that a ₹99 fee applies.', 'How can I pay? Online (UPI, cards, net banking via Razorpay) or cash on delivery.', 'Can I return an item? Returns are accepted within 7 days (confirm final policy before launch).'] },
  'shipping-returns': { title: 'Shipping & Returns', body: ['Delivery is expected in 3–6 working days across India.', 'Returns are accepted within 7 days of delivery for unused items with tags. (Confirm final policy before launch.)'] },
  privacy: { title: 'Privacy Policy', body: ['This page will describe what personal information we collect (such as name, address, phone and email), why, how long we keep it, and how you can ask us to correct or delete it.'] },
  terms: { title: 'Terms & Conditions', body: ['This page will set out the terms for using the site and buying from SHIVANI SILKS, including pricing, orders, payments, shipping, returns and contact details.'] },
};

export default async function Info({ params }: { params: Promise<{ slug: string }> }) {
  const { t } = await getI18n();
  const page = PAGES[(await params).slug];
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-[760px] px-4 py-10 md:px-6">
      <h1 className="mb-4 text-[32px] text-plum md:text-[40px]">{page.title}</h1>
      <p className="mb-6 border border-dashed border-gold bg-white p-3 text-sm">{t.info.draft}</p>
      {page.body.map((p) => <p key={p} className="mb-4">{p}</p>)}
    </article>
  );
}
