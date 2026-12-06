'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Menu, X, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '@/lib/store';

export function SiteHeader() {
  const pathname = usePathname();
  const { storeConfig, cartTotals, openCart, hydrated } = useStore();
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);

  const mobileMenuOpen = openMenuPath === pathname;

  const announcements = storeConfig.announcements;

  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % announcements.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [announcements.length]);

  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return null;
  }

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Our Menu', href: '/menu' },
    { label: 'About', href: '/#about' },
    { label: 'Locations', href: '/info' },
    { label: 'Contact', href: '/info#contact' },
  ];

  return (
    <div className="sticky top-0 z-40 w-full">
      {announcementVisible && announcements.length > 0 && (
        <div className="bg-[#252522] text-[#F3EFE6] text-xs py-2 px-4 border-b border-white/10">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block text-[#F3EFE6]/70 whitespace-nowrap shrink-0">
              {storeConfig.tagline}
            </div>
            <p className="text-center flex-1 font-medium tracking-wide truncate">
              {announcements[announcementIdx % announcements.length]}
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <Link
                href="/admin"
                className="text-[#F3EFE6]/80 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                Admin Demo
              </Link>
              <button
                type="button"
                onClick={() => setAnnouncementVisible(false)}
                aria-label="Dismiss announcement"
                className="text-[#F3EFE6]/60 hover:text-white p-0.5 transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="bg-[#F3EFE6]/95 backdrop-blur-sm border-b border-[#252522]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-extrabold tracking-tight text-[#252522] whitespace-nowrap shrink-0"
          >
            {storeConfig.brandName}
          </Link>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#252522]/80"
          >
            {navLinks.map((link) => {
              const baseHref = link.href.split('#')[0] || '/';
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : link.href === '/#about'
                  ? false
                  : link.href === '/info'
                  ? pathname === '/info'
                  : link.href === '/info#contact'
                  ? false
                  : pathname?.startsWith(baseHref);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#C45E35] ${
                    isActive
                      ? 'text-[#C45E35] font-semibold underline underline-offset-8 decoration-2'
                      : ''
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Bag & Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag, ${hydrated ? cartTotals.itemCount : 0} items`}
              className="relative inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#252522] border border-[#252522]/20 rounded-md hover:border-[#252522]/50 bg-white/70 transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span
                data-testid="cart-count"
                className="font-mono tabular-nums text-xs font-semibold px-1.5 py-0.5 bg-[#252522] text-[#F3EFE6] rounded"
              >
                {hydrated ? cartTotals.itemCount : 0}
              </span>
            </button>

            <Link
              href="/menu"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#C45E35] text-white rounded-md hover:bg-[#A84D28] transition-colors whitespace-nowrap shrink-0"
            >
              Order Now
            </Link>

            <button
              type="button"
              onClick={() =>
                setOpenMenuPath(mobileMenuOpen ? null : pathname ?? '/')
              }
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#252522] border border-[#252522]/20 rounded-md bg-white/70"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden border-t border-[#252522]/10 bg-[#F3EFE6]"
            >
              <nav
                aria-label="Mobile navigation"
                className="px-4 py-4 flex flex-col gap-1"
              >
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setOpenMenuPath(null)}
                    className="flex items-center justify-between py-3 px-2 text-base font-medium text-[#252522] border-b border-[#252522]/8 hover:text-[#C45E35]"
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="w-4 h-4 opacity-50" aria-hidden="true" />
                  </Link>
                ))}
                <Link
                  href="/admin"
                  onClick={() => setOpenMenuPath(null)}
                  className="flex items-center justify-between py-3 px-2 text-base font-medium text-[#79523B] border-b border-[#252522]/8"
                >
                  <span>Admin Dashboard (Demo)</span>
                  <ChevronRight className="w-4 h-4 opacity-50" aria-hidden="true" />
                </Link>
                <div className="pt-3">
                  <Link
                    href="/menu"
                    onClick={() => setOpenMenuPath(null)}
                    className="w-full inline-flex items-center justify-center py-3 px-4 text-sm font-semibold uppercase tracking-wider bg-[#C45E35] text-white rounded-md"
                  >
                    Order Your Food
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}
