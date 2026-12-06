'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  MapPin,
  Phone,
  Mail,
  Truck,
  Store,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { formatNaira } from '@/lib/order-logic';

export default function InfoPage() {
  const { storeConfig } = useStore();
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    storeConfig.faqs[0]?.id ?? null
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      {/* Page Intro */}
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C45E35]">
          Restaurant Information
        </p>
        <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#252522] text-balance">
          Hours, Location, Delivery &amp; Frequently Asked Questions
        </h1>
        <p className="mt-4 text-base text-[#252522]/75 leading-relaxed">
          All business details shown below are configurable sample
          demonstration values for the TABLE &amp; FIRE portfolio project. You
          can update hours, contact details, and delivery charges from the Admin
          Dashboard.
        </p>
      </div>

      {/* Location, Hours, Contact Grid */}
      <div
        id="contact"
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <div className="p-6 bg-white border border-[#252522]/12 rounded-xl">
          <div className="flex items-center gap-2.5 text-[#C45E35] mb-4">
            <Clock className="w-5 h-5" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-[#252522]">
              Opening Hours
            </h2>
          </div>
          <ul className="space-y-3 text-sm">
            {storeConfig.openingHours.map((slot) => (
              <li
                key={slot.days}
                className="flex flex-col pb-2.5 border-b border-[#252522]/8 last:border-b-0 last:pb-0"
              >
                <span className="font-semibold text-[#252522]">
                  {slot.days}
                </span>
                <span className="font-mono tabular-nums text-[#79523B] mt-0.5">
                  {slot.hours}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 bg-white border border-[#252522]/12 rounded-xl">
          <div className="flex items-center gap-2.5 text-[#C45E35] mb-4">
            <MapPin className="w-5 h-5" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-[#252522]">
              Sample Location
            </h2>
          </div>
          <p className="text-sm font-semibold text-[#252522]">
            {storeConfig.sampleAddress}
          </p>
          <p className="text-sm text-[#252522]/75 mt-1">
            {storeConfig.sampleCityState}
          </p>
          <div className="mt-5 pt-4 border-t border-[#252522]/10 space-y-2 text-xs text-[#252522]/70">
            <p>Dine-in seating: Casual tables &amp; outdoor grill terrace</p>
            <p>Express pickup counter located beside the main entrance.</p>
          </div>
        </div>

        <div className="p-6 bg-white border border-[#252522]/12 rounded-xl">
          <div className="flex items-center gap-2.5 text-[#C45E35] mb-4">
            <Phone className="w-5 h-5" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-[#252522]">
              Contact Details
            </h2>
          </div>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#777653] font-bold">
                Sample Order Line
              </p>
              <p className="font-mono text-[#252522] font-semibold mt-0.5">
                {storeConfig.samplePhone}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#777653] font-bold">
                Email
              </p>
              <p className="flex items-center gap-1.5 text-[#252522] mt-0.5">
                <Mail className="w-4 h-4 text-[#79523B]" aria-hidden="true" />
                <span>{storeConfig.sampleEmail}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delivery & Pickup */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-7 bg-[#252522] text-[#F3EFE6] rounded-xl">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Truck className="w-5 h-5 text-[#C45E35]" aria-hidden="true" />
              <h2 className="text-xl font-extrabold text-white">
                Delivery Information
              </h2>
            </div>
            <span className="font-mono tabular-nums text-sm font-bold text-[#C45E35]">
              {formatNaira(storeConfig.deliveryFee)} Flat Fee
            </span>
          </div>
          <p className="mt-4 text-sm text-[#F3EFE6]/80 leading-relaxed">
            {storeConfig.deliveryInfo}
          </p>
        </div>

        <div className="p-7 bg-white border border-[#252522]/12 rounded-xl">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Store className="w-5 h-5 text-[#777653]" aria-hidden="true" />
              <h2 className="text-xl font-extrabold text-[#252522]">
                Pickup Information
              </h2>
            </div>
            <span className="font-mono tabular-nums text-sm font-bold text-[#777653]">
              ₦0 Charge
            </span>
          </div>
          <p className="mt-4 text-sm text-[#252522]/80 leading-relaxed">
            {storeConfig.pickupInfo}
          </p>
        </div>
      </div>

      {/* FAQ Accordion */}
      <section aria-labelledby="faq-heading" className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#79523B]">
          Common Questions
        </p>
        <h2
          id="faq-heading"
          className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#252522]"
        >
          Frequently Asked Questions
        </h2>

        <div className="mt-6 divide-y divide-[#252522]/12 border-y border-[#252522]/12">
          {storeConfig.faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id} className="py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-4 text-left py-1"
                >
                  <span className="text-base font-bold text-[#252522]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-[#79523B] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm text-[#252522]/75 leading-relaxed pr-8">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#C45E35] hover:bg-[#A84D28] text-white text-xs font-bold uppercase tracking-wider rounded-md transition-colors"
          >
            <span>Explore Our Menu</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-[#252522]/20 hover:border-[#252522] text-[#252522] text-xs font-bold uppercase tracking-wider rounded-md transition-colors"
          >
            <span>Open Admin Dashboard</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
