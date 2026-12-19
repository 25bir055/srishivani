import type { Metadata, Viewport } from 'next';
import '@fontsource/playfair-display/600.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/noto-sans-tamil/400.css';
import '@fontsource/noto-sans-tamil/600.css';
import '@fontsource/noto-sans-devanagari/400.css';
import '@fontsource/noto-sans-devanagari/600.css';
import './globals.css';
import { BottomNav } from '@/components/BottomNav';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { getI18n } from '@/lib/i18n-server';
import { I18nProvider } from '@/lib/i18n-client';
import { StoreProvider } from '@/lib/store';
import WhatsAppButton from '@/components/WhatsAppButton';
import Chatbot from '@/components/Chatbot';

export const metadata: Metadata = {
  title: { default: 'SHIVANI SILKS | Elegance in Every Thread', template: '%s | SHIVANI SILKS' },
  description: 'Premium Indian fashion: sarees, sudithar and kids wear for every generation.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#54283B' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, t } = await getI18n();
  return (
    <html lang={lang}>
      <body>
        <I18nProvider lang={lang}>
          <StoreProvider>
            <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[80] focus:bg-white focus:p-3">{t.skip}</a>
            <Header />
            <main id="main" className="pb-16 md:pb-0">{children}</main>
            <Footer />
            <BottomNav />
            <WhatsAppButton />
            <Chatbot />
          </StoreProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
