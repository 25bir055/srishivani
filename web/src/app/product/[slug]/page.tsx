import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { Gallery } from '@/components/Gallery';
import { ProductPurchase } from '@/components/ProductPurchase';
import PincodeChecker from '@/components/PincodeChecker';
import { getProduct, getReviews } from '@/lib/api';
import { discountPct, fill, formatPrice } from '@/lib/format';
import { getI18n } from '@/lib/i18n-server';
import type { Category } from '@/lib/types';

const load = cache(getProduct);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  return p ? { title: p.name, description: p.description.slice(0, 160) || `${p.name} at SHIVANI SILKS` } : { title: 'Not found' };
}

const Stars = ({ n }: { n: number }) => <span aria-label={`${n} / 5`} className="text-gold">{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>;

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { t } = await getI18n();
  const product = await load((await params).slug);
  if (!product) notFound();
  const reviews = await getReviews(product._id).catch(() => []);
  const off = discountPct(product.price, product.mrp);
  const cat = typeof product.category === 'string' ? null : (product.category as Category);

  const isSaree = cat?.slug === 'sarees' || product.slug.includes('saree');

  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: product.name, description: product.description || undefined,
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: product.price, availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
    ...(product.ratingCount > 0 && { aggregateRating: { '@type': 'AggregateRating', ratingValue: product.ratingAvg, reviewCount: product.ratingCount } }),
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 md:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <nav aria-label="Breadcrumb" className="mb-4 text-[13px] text-muted">
        <Link href="/" className="text-plum">{t.c.home}</Link> / <Link href="/shop" className="text-plum">{t.shop.all}</Link>{cat && <> / <Link href={`/shop?category=${cat.slug}`} className="text-plum">{cat.name}</Link></>}
      </nav>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <Gallery product={product} />
        <div>
          <h1 className="mb-2 text-[30px] font-serif text-plum md:text-[40px]">{product.name}</h1>
          {product.ratingCount > 0 && <p className="text-sm text-muted"><Stars n={Math.round(product.ratingAvg)} /> {product.ratingAvg} ({product.ratingCount})</p>}
          <p className="mt-2 text-[26px] font-semibold text-plum">{formatPrice(product.price)}
            {off > 0 && <><s className="mx-2.5 text-base font-normal text-muted">{formatPrice(product.mrp)}</s><em className="text-sm font-normal not-italic text-[#2f7a4d]">{fill(t.c.off, { n: off })}</em></>}
          </p>
          <ProductPurchase product={product} />

          <PincodeChecker />

          {isSaree && (
            <div className="my-4 border border-stone-200 rounded-lg p-4 bg-white text-xs space-y-2 text-stone-700">
              <h3 className="font-bold text-plum text-sm">Product Specifications:</h3>
              <p>• <strong>Saree Length:</strong> 5.5 Metres</p>
              <p>• <strong>Blouse Piece:</strong> Included (0.8 Metre unstitched blouse piece)</p>
              <p>• <strong>Fabric & Care:</strong> Pure / Handloom Silk. Dry clean recommended.</p>
              <p>• <strong>Occasion:</strong> Bridal, Festive, Wedding & Party Wear</p>
            </div>
          )}

          <div className="border border-line bg-white p-4 text-sm"><h2 className="mb-2 font-body text-[15px] font-semibold">{t.p.delivery}</h2><p>{t.p.dl1}</p><p>{t.p.dl2}</p><p>{t.p.dl3}</p></div>
        </div>
      </div>
      {product.description && <section className="mt-10"><h2 className="mb-3 text-[26px] font-serif text-plum">{t.p.description}</h2><p className="max-w-[640px] whitespace-pre-line text-stone-700 leading-relaxed">{product.description}</p></section>}
      <section className="mb-10 mt-10"><h2 className="mb-3 text-[26px] font-serif text-plum">{t.p.reviews}</h2>
        {reviews.length ? reviews.map((r) => <div key={r._id} className="mb-3 border-l-[3px] border-gold bg-white p-4"><Stars n={r.rating} /><p className="my-1 text-sm">{r.text}</p><p className="text-xs text-muted">{r.user?.name}</p></div>) : <p className="text-muted">{t.p.noReviews}</p>}
      </section>
    </div>
  );
}
