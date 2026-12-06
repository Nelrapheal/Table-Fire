'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { formatNaira } from '@/lib/order-logic';

export function SiteFooter() {
  const pathname = usePathname();
  const { storeConfig } = useStore();

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-[#252522] text-[#F3EFE6] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/12">
          {/* Brand Column */}
          <div>
            <Link
              href="/"
              className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-white"
            >
              {storeConfig.brandName}
            </Link>
            <p className="mt-3 text-sm text-[#F3EFE6]/75 leading-relaxed max-w-xs">
              {storeConfig.tagline} Contemporary Nigerian dining, flame-grilled
              favourites, and comfort plates prepared fresh daily.
            </p>
            <p className="mt-4 text-xs text-[#F3EFE6]/55">
              Portfolio demonstration website — sample business details shown.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#F3EFE6]/60 mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-[#F3EFE6]/85 hover:text-[#C45E35] transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/menu"
                  className="text-[#F3EFE6]/85 hover:text-[#C45E35] transition-colors"
                >
                  Full Digital Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  className="text-[#F3EFE6]/85 hover:text-[#C45E35] transition-colors"
                >
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  href="/info"
                  className="text-[#F3EFE6]/85 hover:text-[#C45E35] transition-colors"
                >
                  Locations, Hours & FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-[#C45E35] hover:underline underline-offset-4 font-medium"
                >
                  Open Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Opening Hours & Delivery */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#F3EFE6]/60 mb-4">
              Hours & Delivery
            </h3>
            <ul className="space-y-2 text-sm text-[#F3EFE6]/85">
              {storeConfig.openingHours.map((item) => (
                <li key={item.days} className="flex flex-col">
                  <span className="font-medium text-white">{item.days}</span>
                  <span className="text-[#F3EFE6]/70 tabular-nums">
                    {item.hours}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-[#F3EFE6]/70 leading-relaxed">
              Standard Demo Delivery Fee:{' '}
              <span className="font-mono tabular-nums text-white font-medium">
                {formatNaira(storeConfig.deliveryFee)}
              </span>{' '}
              · Pickup is always free.
            </p>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#F3EFE6]/60 mb-4">
              Contact (Sample Demo)
            </h3>
            <div className="space-y-2 text-sm text-[#F3EFE6]/85">
              <p>{storeConfig.sampleAddress}</p>
              <p className="text-[#F3EFE6]/70">{storeConfig.sampleCityState}</p>
              <p className="pt-1 font-mono text-xs text-white">
                {storeConfig.samplePhone}
              </p>
              <p className="text-[#F3EFE6]/80">{storeConfig.sampleEmail}</p>
            </div>
            <div className="mt-5 flex items-center gap-4 text-xs font-medium uppercase tracking-wider text-[#F3EFE6]/75">
              <Link href="/info#contact" className="hover:text-white">
                Instagram
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/info#contact" className="hover:text-white">
                WhatsApp
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/info#contact" className="hover:text-white">
                X / Twitter
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F3EFE6]/60">
          <p>
            © {new Date().getFullYear()} {storeConfig.brandName}. Fictional
            Nigerian Restaurant Portfolio Demonstration.
          </p>
          <p>All orders placed on this site are demonstration orders only.</p>
        </div>
      </div>
    </footer>
  );
}
