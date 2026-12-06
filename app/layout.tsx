import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from 'next/font/google';
import { MotionConfig } from 'motion/react';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CustomiseModal } from '@/components/CustomiseModal';
import { CartDrawer } from '@/components/CartDrawer';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-bricolage',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'TABLE & FIRE — Contemporary Nigerian Restaurant & Online Ordering',
  description:
    'Good food. No ordinary moments. Order smoky Nigerian party jollof, flame-grilled suya, small chops, burgers, and signature chapman online.',
  openGraph: {
    title: 'TABLE & FIRE — Contemporary Nigerian Restaurant',
    description:
      'Good food. No ordinary moments. Explore our Nigerian dishes, grills, small chops, and online ordering experience.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TABLE & FIRE — Contemporary Nigerian Restaurant',
    description:
      'Good food. No ordinary moments. Order Nigerian classics and contemporary comfort food online.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-[#F3EFE6] text-[#252522] antialiased"
      >
        <MotionConfig reducedMotion="user">
          <StoreProvider>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <CustomiseModal />
            <CartDrawer />
          </StoreProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
