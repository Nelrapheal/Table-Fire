'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useStore } from '@/lib/store';
import { filterMenuItems } from '@/lib/order-logic';
import { DishCard } from './DishCard';

export function MenuClient() {
  const searchParams = useSearchParams();
  const { menuItems, categories } = useStore();

  const urlCat = searchParams.get('category') || 'All';
  const [catOverride, setCatOverride] = useState<{
    urlCat: string;
    selected: string;
  } | null>(null);

  const selectedCategory =
    catOverride && catOverride.urlCat === urlCat ? catOverride.selected : urlCat;

  const setSelectedCategory = (category: string) => {
    setCatOverride({ urlCat, selected: category });
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);

  const allTabs = ['All', ...categories];

  const baseFiltered = filterMenuItems(menuItems, selectedCategory, searchQuery);
  const filteredItems = showAvailableOnly
    ? baseFiltered.filter((i) => i.available)
    : baseFiltered;

  const availableCount = menuItems.filter((i) => i.available).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      {/* Header */}
      <div className="border-b border-[#252522]/12 pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C45E35]">
          Freshly Prepared Daily
        </p>
        <div className="mt-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#252522]">
              The TABLE &amp; FIRE Menu
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#252522]/75 max-w-2xl">
              {menuItems.length} signature dishes across {categories.length}{' '}
              categories ·{' '}
              <span className="font-mono tabular-nums font-semibold text-[#252522]">
                {availableCount}
              </span>{' '}
              currently available for online order.
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full lg:w-80 shrink-0">
            <Search
              className="w-4 h-4 text-[#252522]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search menu dishes"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jollof, suya, wings..."
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#252522]/50 hover:text-[#252522]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Menu categories"
            className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0"
          >
            {allTabs.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#252522] text-[#F3EFE6]'
                      : 'bg-white text-[#252522]/80 border border-[#252522]/15 hover:border-[#252522]/40'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#252522]/80 cursor-pointer shrink-0 select-none">
            <input
              type="checkbox"
              checked={showAvailableOnly}
              onChange={(e) => setShowAvailableOnly(e.target.checked)}
              className="w-4 h-4 accent-[#C45E35] rounded"
            />
            <span>Available only</span>
          </label>
        </div>
      </div>

      {/* Results Grid */}
      {filteredItems.length === 0 ? (
        <div className="py-20 text-center bg-white/70 border border-[#252522]/12 rounded-xl mt-8 px-4">
          <h2 className="text-xl font-bold text-[#252522]">
            No matching dishes found
          </h2>
          <p className="mt-2 text-sm text-[#252522]/70 max-w-md mx-auto">
            Try clearing your search filter or switching back to all menu
            categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setShowAvailableOnly(false);
            }}
            className="mt-5 px-5 py-2.5 bg-[#C45E35] text-white text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#A84D28]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          data-testid="menu-grid"
          className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {filteredItems.map((item, idx) => (
            <DishCard key={item.id} item={item} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
