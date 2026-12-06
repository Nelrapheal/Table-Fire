'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, Flame, Clock, MapPin } from 'lucide-react';
import { useStore } from '@/lib/store';
import { DEMO_TESTIMONIALS } from '@/lib/seed-data';
import { formatNaira } from '@/lib/order-logic';
import { DishImage } from './DishImage';
import { DishCard } from './DishCard';

const CATEGORY_VISUALS: Record<
  string,
  { image: string; subtitle: string }
> = {
  'Nigerian Classics': {
    image: '/images/ofada-ayamase.jpg',
    subtitle: 'Ofada, Party Jollof, Efo Riro & Pepper Soups',
  },
  'Grills & Barbecue': {
    image: '/images/beef-suya.jpg',
    subtitle: 'Beef Suya, Flame Chicken, Asun & BBQ Wings',
  },
  'Rice & Pasta': {
    image: '/images/hero-jollof.jpg',
    subtitle: 'Smoky Jollof, Native Rice, Fried Rice & Stir-fry',
  },
  'Burgers & Sandwiches': {
    image: '/images/burger-shawarma.jpg',
    subtitle: 'Suya Smash Burgers & Loaded Shawarma Wraps',
  },
  'Small Chops': {
    image: '/images/wings-small-chops.jpg',
    subtitle: 'Puff Puff, Samosas, Spring Rolls & Gizdodo',
  },
  Sides: {
    image: '/images/hero-jollof.jpg',
    subtitle: 'Sweet Dodo, Steamed Moi Moi, Slaw & Yam Fries',
  },
  Drinks: {
    image: '/images/chapman-juice.jpg',
    subtitle: 'Signature Chapman, Fresh Juices & Spiced Zobo',
  },
};

export function HomeClient() {
  const { menuItems, categories, storeConfig } = useStore();

  const popularDishes = menuItems
    .filter((item) => item.featured)
    .slice(0, 6);

  return (
    <div className="w-full overflow-x-clip">
      {/* 1. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 lg:pt-12 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 flex flex-col justify-center"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C45E35]">
              {storeConfig.tagline}
            </p>
            <h1 className="mt-4 text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight text-[#252522] leading-[1.03] text-balance">
              COME HUNGRY. LEAVE HAPPY.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#252522]/80 leading-relaxed max-w-xl">
              From familiar Nigerian favourites to flame-grilled comfort food,
              there&apos;s always something worth coming back for.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/menu"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C45E35] hover:bg-[#A84D28] text-white text-xs sm:text-sm font-bold uppercase tracking-wider rounded-md transition-colors whitespace-nowrap"
              >
                <span>EXPLORE OUR MENU</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/menu"
                className="inline-flex items-center justify-center px-6 py-3.5 bg-white border border-[#252522] text-[#252522] hover:bg-[#252522] hover:text-[#F3EFE6] text-xs sm:text-sm font-bold uppercase tracking-wider rounded-md transition-colors whitespace-nowrap"
              >
                ORDER YOUR FOOD
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-[#252522]/12 grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="font-mono tabular-nums text-lg font-extrabold text-[#252522]">
                  {menuItems.filter((i) => i.available).length} Dishes
                </p>
                <p className="text-[#252522]/65 mt-0.5">Available today</p>
              </div>
              <div>
                <p className="font-mono tabular-nums text-lg font-extrabold text-[#252522]">
                  20–30m
                </p>
                <p className="text-[#252522]/65 mt-0.5">Pickup prep</p>
              </div>
              <div>
                <p className="font-mono tabular-nums text-lg font-extrabold text-[#252522]">
                  {formatNaira(storeConfig.deliveryFee)}
                </p>
                <p className="text-[#252522]/65 mt-0.5">Demo delivery</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-7 relative min-h-[300px] sm:min-h-[420px] lg:min-h-[520px] rounded-xl overflow-hidden bg-[#252522] border border-[#252522]/15"
          >
            <DishImage
              src="/images/hero-jollof.jpg"
              alt="Smoky Nigerian party jollof rice with flame-grilled chicken and sweet plantain"
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#252522]/80 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#F3EFE6]/80 font-semibold">
                  Kitchen Signature · Open Flame
                </p>
                <p className="text-lg sm:text-xl font-bold mt-0.5">
                  Smoky Party Jollof & Charred Chicken
                </p>
              </div>
              <Link
                href="/menu?category=Rice+%26+Pasta"
                className="text-xs font-semibold uppercase tracking-wider underline underline-offset-4 text-[#F3EFE6] hover:text-[#C45E35] whitespace-nowrap"
              >
                View Rice & Grills
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. POPULAR DISHES */}
      <section className="bg-white border-y border-[#252522]/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#777653]">
                Kitchen Favourites
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#252522]">
                Popular Dishes Right Now
              </h2>
            </div>
            <Link
              href="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C45E35] hover:text-[#A84D28] whitespace-nowrap"
            >
              <span>See all {menuItems.length} dishes</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {popularDishes.map((dish, idx) => (
              <DishCard key={dish.id} item={dish} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. MENU CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#79523B]">
              Explore By Course
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#252522]">
              Seven Ways to Fill Your Table
            </h2>
          </div>
          <p className="text-sm text-[#252522]/70 max-w-md">
            Whether you are ordering solo lunch, late-night suya, or small chops
            for the whole room, jump straight to what you crave.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat, idx) => {
            const count = menuItems.filter((i) => i.category === cat).length;
            const visual = CATEGORY_VISUALS[cat] ?? {
              image: '/images/hero-jollof.jpg',
              subtitle: 'Freshly prepared kitchen plates',
            };
            const isFirst = idx === 0;
            return (
              <Link
                key={cat}
                href={`/menu?category=${encodeURIComponent(cat)}`}
                className={`group relative overflow-hidden rounded-xl bg-[#252522] border border-[#252522]/15 min-h-[220px] flex flex-col justify-end p-5 transition-transform duration-200 hover:-translate-y-0.5 ${
                  isFirst ? 'sm:col-span-2' : ''
                }`}
              >
                <DishImage
                  src={visual.image}
                  alt={cat}
                  className="object-cover transition-transform duration-500 group-hover:scale-105 opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#252522]/95 via-[#252522]/45 to-transparent" />
                <div className="relative z-10 text-white">
                  <p className="text-[11px] font-mono uppercase tracking-widest text-[#F3EFE6]/75">
                    {count} {count === 1 ? 'Dish' : 'Dishes'}
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold tracking-tight">
                    {cat}
                  </h3>
                  <p className="mt-1 text-xs text-[#F3EFE6]/80 line-clamp-1">
                    {visual.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. BRAND STORY */}
      <section
        id="about"
        className="bg-[#252522] text-[#F3EFE6] py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#33332F]">
                <DishImage
                  src="/images/ofada-ayamase.jpg"
                  alt="Ofada rice and Ayamase stew prepared in ceramic bowl"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#33332F] mt-8">
                <DishImage
                  src="/images/beef-suya.jpg"
                  alt="Flame-charred beef suya skewers with yaji spice"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C45E35]">
                Our Kitchen Philosophy
              </p>
              <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
                Nigerian Flavour, Live Fire, Zero Shortcuts.
              </h2>
              <p className="mt-5 text-base text-[#F3EFE6]/80 leading-relaxed">
                TABLE &amp; FIRE was created around a simple belief: everyday
                Nigerian meals deserve the craft, warmth, and consistency of a
                favourite neighbourhood dining room — whether you eat with us at
                the table or unbox dinner at your desk.
              </p>
              <p className="mt-4 text-base text-[#F3EFE6]/80 leading-relaxed">
                Our tomatoes are slow-roasted before they ever touch rice, our
                suya is crusted in house-ground yaji and seared over glowing
                charcoal, and our burgers and wraps borrow directly from the
                Nigerian spice rack.
              </p>

              <div className="mt-8 pt-8 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <Flame className="w-5 h-5 text-[#C45E35] mb-2" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-white">Live Charcoal</h3>
                  <p className="mt-1 text-xs text-[#F3EFE6]/70">
                    Open-flame grills for authentic smoke and char.
                  </p>
                </div>
                <div>
                  <Clock className="w-5 h-5 text-[#C45E35] mb-2" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-white">Made Daily</h3>
                  <p className="mt-1 text-xs text-[#F3EFE6]/70">
                    Fresh stocks, stews, and cold-pressed juices every morning.
                  </p>
                </div>
                <div>
                  <MapPin className="w-5 h-5 text-[#C45E35] mb-2" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-white">Built to Travel</h3>
                  <p className="mt-1 text-xs text-[#F3EFE6]/70">
                    Packed hot for solo lunches and group gatherings alike.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PROMOTIONAL CAMPAIGN */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="bg-[#C45E35] text-white rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">
              Lunch · Dinner · Group Platters
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.06] text-balance">
              YOUR NEXT FAVOURITE MEAL IS ONE ORDER AWAY.
            </h2>
            <p className="mt-4 text-base text-white/90 max-w-lg leading-relaxed">
              Customise your protein, add extra sweet plantain or moi moi, and
              send your order straight through in seconds.
            </p>
            <div className="mt-7">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#252522] hover:bg-[#191917] text-white text-xs sm:text-sm font-bold uppercase tracking-wider rounded-md transition-colors"
              >
                <span>ORDER NOW</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[340px] bg-[#79523B]">
            <DishImage
              src="/images/wings-small-chops.jpg"
              alt="BBQ chicken wings and small chops platter"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 6. FICTIONAL DEMONSTRATION TESTIMONIALS */}
      <section className="bg-white border-t border-[#252522]/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#777653]">
                Fictional Demonstration Reviews (Portfolio Demo)
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#252522]">
                Sample Customer Stories
              </h2>
            </div>
            <p className="text-xs text-[#252522]/65 max-w-sm">
              Illustrative fictional reviews created solely for this portfolio
              restaurant demonstration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DEMO_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="p-6 bg-[#F3EFE6]/65 border border-[#252522]/12 rounded-xl flex flex-col justify-between"
              >
                <p className="text-sm text-[#252522]/85 leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="mt-6 pt-4 border-t border-[#252522]/10">
                  <p className="text-sm font-bold text-[#252522]">{item.name}</p>
                  <p className="text-xs text-[#79523B] mt-0.5">
                    {item.role} · {item.city}
                  </p>
                  <p className="text-xs text-[#777653] mt-1 font-medium">
                    Ordered: {item.favouriteDish}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 7. RESTAURANT INFO SUMMARY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="p-6 sm:p-8 bg-[#E7E0D3]/60 border border-[#252522]/12 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#79523B]">
              Visit, Pickup or Delivery Info
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#252522]">
              {storeConfig.sampleAddress}
            </h2>
            <p className="mt-1 text-sm text-[#252522]/75">
              {storeConfig.sampleCityState} · Open daily from 11:00 AM
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/info"
              className="px-5 py-3 bg-white border border-[#252522]/20 hover:border-[#252522] text-[#252522] text-xs font-bold uppercase tracking-wider rounded-md transition-colors"
            >
              Hours, Delivery & FAQ
            </Link>
            <Link
              href="/admin"
              className="px-5 py-3 bg-[#252522] hover:bg-[#3A3A35] text-[#F3EFE6] text-xs font-bold uppercase tracking-wider rounded-md transition-colors"
            >
              Open Admin Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
