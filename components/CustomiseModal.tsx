'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Minus, Plus, Check } from 'lucide-react';
import { useStore } from '@/lib/store';
import {
  calculateCustomisedUnitPrice,
  formatNaira,
} from '@/lib/order-logic';
import { MenuItem } from '@/lib/types';
import { DishImage } from './DishImage';

function CustomiseForm({
  item,
  onClose,
}: {
  item: MenuItem;
  onClose: () => void;
}) {
  const { addToCart, openCart } = useStore();
  const [portionId, setPortionId] = useState<string | undefined>(
    item.portions[0]?.id
  );
  const [proteinId, setProteinId] = useState<string | undefined>(
    item.proteins[0]?.id
  );
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const unitPrice = calculateCustomisedUnitPrice(item, {
    portionId,
    proteinId,
    addonIds,
    specialInstructions,
  });
  const totalPrice = unitPrice * quantity;

  const toggleAddon = (id: string) => {
    setAddonIds((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item.available) return;

    const selectedPortion = item.portions.find((p) => p.id === portionId);
    const selectedProtein = item.proteins.find((p) => p.id === proteinId);
    const selectedAddons = item.addons
      .filter((a) => addonIds.includes(a.id))
      .map((a) => a.label);

    addToCart({
      cartItemId: `${item.id}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      menuItemId: item.id,
      name: item.name,
      image: item.image,
      category: item.category,
      basePrice: item.price,
      unitPrice,
      quantity,
      portionLabel: selectedPortion?.label,
      proteinLabel: selectedProtein?.label,
      addonLabels: selectedAddons,
      specialInstructions: specialInstructions.trim(),
    });

    onClose();
    openCart();
  };

  return (
    <motion.form
      onSubmit={handleConfirm}
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 24, scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="relative z-10 w-full sm:max-w-xl max-h-[92vh] bg-[#F3EFE6] text-[#252522] rounded-t-xl sm:rounded-xl overflow-hidden flex flex-col border border-[#252522]/15 shadow-2xl"
    >
      {/* Header with photo */}
      <div className="relative h-44 sm:h-52 w-full shrink-0 bg-[#252522]">
        <DishImage src={item.image} alt={item.name} className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#252522]/85 via-[#252522]/30 to-transparent" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close customisation modal"
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#252522]/80 text-white flex items-center justify-center hover:bg-[#252522] transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
        <div className="absolute bottom-4 left-5 right-5 text-white">
          <p className="text-[11px] uppercase tracking-widest text-[#F3EFE6]/80 font-medium">
            {item.category}
            {item.spiceLevel ? ` · ${item.spiceLevel} Spice` : ''}
          </p>
          <h2
            id="customise-modal-title"
            className="text-xl sm:text-2xl font-extrabold leading-tight mt-0.5"
          >
            {item.name}
          </h2>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        <p className="text-sm text-[#252522]/80 leading-relaxed">
          {item.description}
        </p>

        {/* Portion Sizes */}
        {item.portions.length > 0 && (
          <fieldset>
            <legend className="text-xs font-bold uppercase tracking-widest text-[#79523B] mb-2.5">
              Select Portion Size
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {item.portions.map((portion) => {
                const selected = portionId === portion.id;
                return (
                  <button
                    key={portion.id}
                    type="button"
                    onClick={() => setPortionId(portion.id)}
                    className={`flex items-center justify-between px-3.5 py-3 text-left text-sm rounded-lg border transition-colors ${
                      selected
                        ? 'bg-white border-[#C45E35] text-[#252522] font-semibold'
                        : 'bg-white/60 border-[#252522]/15 text-[#252522]/80 hover:border-[#252522]/35'
                    }`}
                  >
                    <span>{portion.label}</span>
                    <span className="font-mono tabular-nums text-xs text-[#79523B]">
                      {portion.priceDelta > 0
                        ? `+${formatNaira(portion.priceDelta)}`
                        : 'Included'}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Protein Options */}
        {item.proteins.length > 0 && (
          <fieldset>
            <legend className="text-xs font-bold uppercase tracking-widest text-[#79523B] mb-2.5">
              Choose Protein
            </legend>
            <div className="space-y-2">
              {item.proteins.map((protein) => {
                const selected = proteinId === protein.id;
                return (
                  <button
                    key={protein.id}
                    type="button"
                    onClick={() => setProteinId(protein.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-3 text-left text-sm rounded-lg border transition-colors ${
                      selected
                        ? 'bg-white border-[#C45E35] text-[#252522] font-semibold'
                        : 'bg-white/60 border-[#252522]/15 text-[#252522]/80 hover:border-[#252522]/35'
                    }`}
                  >
                    <span>{protein.label}</span>
                    <span className="font-mono tabular-nums text-xs text-[#79523B]">
                      {protein.priceDelta > 0
                        ? `+${formatNaira(protein.priceDelta)}`
                        : 'Included'}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Paid Add-ons */}
        {item.addons.length > 0 && (
          <fieldset>
            <legend className="text-xs font-bold uppercase tracking-widest text-[#79523B] mb-2.5">
              Optional Add-ons
            </legend>
            <div className="space-y-2">
              {item.addons.map((addon) => {
                const checked = addonIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    aria-pressed={checked}
                    className={`w-full flex items-center justify-between px-3.5 py-3 text-left text-sm rounded-lg border transition-colors ${
                      checked
                        ? 'bg-white border-[#C45E35] text-[#252522]'
                        : 'bg-white/60 border-[#252522]/15 text-[#252522]/80 hover:border-[#252522]/35'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border ${
                          checked
                            ? 'bg-[#C45E35] border-[#C45E35] text-white'
                            : 'border-[#252522]/30 bg-white'
                        }`}
                      >
                        {checked && (
                          <Check className="w-3 h-3" aria-hidden="true" />
                        )}
                      </span>
                      <span className={checked ? 'font-semibold' : ''}>
                        {addon.label}
                      </span>
                    </span>
                    <span className="font-mono tabular-nums text-xs font-medium text-[#79523B]">
                      +{formatNaira(addon.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Special Instructions */}
        <div>
          <label
            htmlFor="dish-special-instructions"
            className="block text-xs font-bold uppercase tracking-widest text-[#79523B] mb-2"
          >
            Special Preparation Instructions (Optional)
          </label>
          <textarea
            id="dish-special-instructions"
            rows={2}
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
            placeholder="E.g. Extra pepper sauce on the side, no onions..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
          />
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="p-4 sm:p-5 bg-white border-t border-[#252522]/12 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center border border-[#252522]/20 rounded-lg bg-[#F3EFE6]/60">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="w-10 h-10 flex items-center justify-center text-[#252522] hover:bg-[#252522]/10 rounded-l-lg"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
          <span
            data-testid="customise-quantity"
            className="w-9 text-center font-mono tabular-nums text-sm font-bold"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            aria-label="Increase quantity"
            className="w-10 h-10 flex items-center justify-center text-[#252522] hover:bg-[#252522]/10 rounded-r-lg"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="submit"
          data-testid="confirm-customise-btn"
          className="flex-1 py-3 px-5 bg-[#C45E35] hover:bg-[#A84D28] text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-between gap-2"
        >
          <span>Add to Order</span>
          <span className="font-mono tabular-nums font-bold">
            {formatNaira(totalPrice)}
          </span>
        </button>
      </div>
    </motion.form>
  );
}

export function CustomiseModal() {
  const { customisingItem, closeCustomiser } = useStore();

  if (!customisingItem) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customise-modal-title"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCustomiser}
          className="fixed inset-0 bg-[#252522]/65 backdrop-blur-[2px]"
        />
        <CustomiseForm
          key={customisingItem.id}
          item={customisingItem}
          onClose={closeCustomiser}
        />
      </div>
    </AnimatePresence>
  );
}
