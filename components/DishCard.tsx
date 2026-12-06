'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, SlidersHorizontal, Check } from 'lucide-react';
import { MenuItem } from '@/lib/types';
import { formatNaira } from '@/lib/order-logic';
import { useStore } from '@/lib/store';
import { DishImage } from './DishImage';

interface DishCardProps {
  item: MenuItem;
  index?: number;
}

export function DishCard({ item, index = 0 }: DishCardProps) {
  const { openCustomiser, addToCart } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const hasCustomisations =
    item.portions.length > 1 ||
    item.proteins.length > 0 ||
    item.addons.length > 0;

  const handleQuickAdd = () => {
    if (!item.available) return;

    if (hasCustomisations) {
      openCustomiser(item);
      return;
    }

    addToCart({
      cartItemId: `${item.id}-${Date.now()}`,
      menuItemId: item.id,
      name: item.name,
      image: item.image,
      category: item.category,
      basePrice: item.price,
      unitPrice: item.price,
      quantity: 1,
      portionLabel: item.portions[0]?.label,
      addonLabels: [],
      specialInstructions: '',
    });

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.article
      initial={index < 6 ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.25, delay: index < 6 ? 0 : Math.min((index % 3) * 0.04, 0.16) }}
      className={`group flex flex-col bg-white border border-[#252522]/12 rounded-lg overflow-hidden transition-transform duration-200 ${
        item.available ? 'hover:-translate-y-0.5' : 'opacity-75'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E7E0D3]">
        <DishImage
          src={item.image}
          alt={item.name}
          priority={index < 3}
          className={`object-cover transition-transform duration-500 ${
            item.available ? 'group-hover:scale-[1.03]' : 'grayscale'
          }`}
        />
        {!item.available && (
          <div className="absolute inset-0 bg-[#252522]/55 flex items-center justify-center p-4">
            <span className="bg-[#252522] text-[#F3EFE6] px-3 py-1.5 text-xs font-semibold uppercase tracking-widest border border-white/20">
              Currently Unavailable
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5">
        {/* Unboxed inline metadata per zero-pill rule */}
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#777653]">
          <span className="truncate">{item.category}</span>
          {item.spiceLevel && (
            <>
              <span aria-hidden="true">·</span>
              <span>{item.spiceLevel}</span>
            </>
          )}
          {item.prepTime && (
            <>
              <span aria-hidden="true">·</span>
              <span>{item.prepTime}</span>
            </>
          )}
        </div>

        <h3 className="mt-2 text-lg font-bold text-[#252522] leading-snug">
          {item.name}
        </h3>

        <p className="mt-2 text-sm text-[#252522]/70 leading-relaxed line-clamp-2 flex-1">
          {item.description}
        </p>

        <div className="mt-5 pt-4 border-t border-[#252522]/10 flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#79523B] font-medium">
              {item.portions.length > 1 ? 'From' : 'Price'}
            </span>
            <span className="font-mono tabular-nums text-lg font-bold text-[#252522]">
              {formatNaira(item.price)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasCustomisations && item.available && (
              <button
                type="button"
                onClick={() => openCustomiser(item)}
                aria-label={`Customise ${item.name}`}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#252522] border border-[#252522]/20 rounded-md hover:border-[#252522] transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Customise</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!item.available}
              aria-label={
                item.available
                  ? `Add ${item.name} to order`
                  : `${item.name} is unavailable`
              }
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors whitespace-nowrap ${
                !item.available
                  ? 'bg-[#252522]/15 text-[#252522]/45 cursor-not-allowed'
                  : justAdded
                  ? 'bg-[#777653] text-white'
                  : 'bg-[#C45E35] text-white hover:bg-[#A84D28]'
              }`}
            >
              {!item.available ? (
                <span>Unavailable</span>
              ) : justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{hasCustomisations ? 'Order' : 'Add'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
