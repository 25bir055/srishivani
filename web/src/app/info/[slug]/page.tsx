import { notFound } from 'next/navigation';
import { getI18n } from '@/lib/i18n-server';

const PAGES: Record<string, { title: string; body: string[] }> = {
  about: {
    title: 'About SHIVANI SILKS',
    body: [
      'SHIVANI SILKS is a premier Indian textile brand celebrating traditional Indian weaving, handloom silk sarees, designer salwar suits, and traditional kids wear.',
      'Founded with a passion for preserving authentic Indian heritage and handloom craftsmanship, Shivani Silks brings together weavers from Kanchipuram, Banaras, Tussar, and cotton weaving clusters.',
      'Our motto "Elegance in Every Thread" reflects our dedication to premium quality fabrics, intricate pure zari weaving, and ethical artisan partnerships.'
    ]
  },
  'about-us': {
    title: 'About SHIVANI SILKS',
    body: [
      'SHIVANI SILKS is a premier Indian textile brand celebrating traditional Indian weaving, handloom silk sarees, designer salwar suits, and traditional kids wear.',
      'Founded with a passion for preserving authentic Indian heritage and handloom craftsmanship, Shivani Silks brings together weavers from Kanchipuram, Banaras, Tussar, and cotton weaving clusters.',
      'Our motto "Elegance in Every Thread" reflects our dedication to premium quality fabrics, intricate pure zari weaving, and ethical artisan partnerships.'
    ]
  },
  contact: {
    title: 'Contact Customer Support',
    body: [
      'We are here to assist you with order inquiries, custom saree design requests, and product advice.',
      '📍 Store Location: Shivani Silks Main Boutique, Commercial Street, Chennai, Tamil Nadu - 600001',
      '📞 Phone / WhatsApp: +91 98765 43210',
      '✉️ Email Support: support@shivanisilks.com',
      '⏰ Business Hours: Monday to Saturday (9:30 AM - 8:30 PM IST)'
    ]
  },
  'contact-us': {
    title: 'Contact Customer Support',
    body: [
      'We are here to assist you with order inquiries, custom saree design requests, and product advice.',
      '📍 Store Location: Shivani Silks Main Boutique, Commercial Street, Chennai, Tamil Nadu - 600001',
      '📞 Phone / WhatsApp: +91 98765 43210',
      '✉️ Email Support: support@shivanisilks.com',
      '⏰ Business Hours: Monday to Saturday (9:30 AM - 8:30 PM IST)'
    ]
  },
  faq: {
    title: 'Frequently Asked Questions (FAQs)',
    body: [
      'Q: What are the shipping charges?',
      'A: Shipping is FREE across India on all orders above ₹1,999. For orders below ₹1,999, a flat shipping fee of ₹99 applies.',
      'Q: What payment options are available?',
      'A: We accept all major online payment methods via Razorpay, including UPI (Google Pay, PhonePe, Paytm), Credit Cards, Debit Cards, and Net Banking.',
      'Q: How long does delivery take?',
      'A: Delivery across major cities in India takes 3 to 5 weekdays. Other regions take 5 to 7 weekdays.',
      'Q: How do I track my order?',
      'A: You can track your order live using your SS Order Number and Mobile Number on our Track Order page (/track).'
    ]
  },
  'shipping-returns': {
    title: 'Shipping & Return Policy',
    body: [
      'Delivery Timeline: All orders are dispatched within 24–48 hours. Estimated delivery is 3 to 7 weekdays across India.',
      'Order Tracking: You will receive live WhatsApp and email notifications with your AWB courier tracking number once shipped.',
      'Returns & Exchange: We offer a hassle-free 7-day return policy for damaged, defective, or incorrect items with unboxing video proof.'
    ]
  },
  'shipping-policy': {
    title: 'Shipping & Delivery Policy',
    body: [
      'Shipping is FREE across India on all orders above ₹1,999. A ₹99 shipping fee applies to orders below ₹1,999.',
      'All orders are safely packed and dispatched through trusted courier partners (Delhivery, Blue Dart, Shiprocket).',
      'Estimated delivery time is 3 to 5 weekdays for metro cities and 5 to 7 weekdays for other locations in India.'
    ]
  },
  'return-policy': {
    title: 'Return, Exchange & Refund Policy',
    body: [
      'Returns and exchanges are accepted within 7 days of delivery for unused products with original tags attached.',
      'If you receive a defective, damaged, or incorrect saree, please contact our support team on WhatsApp within 48 hours.',
      'Approved refunds are processed to your original online payment method within 5–7 business days.'
    ]
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'At SHIVANI SILKS, we prioritize your privacy and data protection.',
      'We collect customer information (name, address, phone number, email) solely for fulfilling orders and providing order status updates.',
      'We never sell, rent, or lease customer data to third parties. All online payments are securely processed through Razorpay using SSL encryption.'
    ]
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'By accessing and shopping at SHIVANI SILKS, you agree to comply with our store policies.',
      'All saree images, fabric descriptions, and pricing are accurate at the time of listing.',
      'We reserve the right to cancel orders in case of pricing errors or stock unavailability, in which case full refunds are issued immediately.'
    ]
  }
};

export default async function Info({ params }: { params: Promise<{ slug: string }> }) {
  const { t } = await getI18n();
  const slug = (await params).slug.toLowerCase();
  const page = PAGES[slug] || PAGES['about'];

  return (
    <article className="mx-auto max-w-[800px] px-4 py-12 md:px-6 leading-relaxed">
      <h1 className="mb-6 text-3xl font-serif text-plum md:text-4xl">{page.title}</h1>
      <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-sm space-y-4 text-stone-700 text-sm">
        {page.body.map((p, idx) => (
          <p key={idx} className="whitespace-pre-line">{p}</p>
        ))}
      </div>
    </article>
  );
}
