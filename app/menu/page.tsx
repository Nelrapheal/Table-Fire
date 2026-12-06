import React, { Suspense } from 'react';
import { MenuClient } from '@/components/MenuClient';

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="h-10 w-64 bg-[#E7E0D3] rounded animate-pulse" />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-80 bg-white/70 border border-[#252522]/10 rounded-lg animate-pulse"
              />
            ))}
          </div>
        </div>
      }
    >
      <MenuClient />
    </Suspense>
  );
}
