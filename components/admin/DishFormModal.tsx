'use client';

import React, { useState } from 'react';
import { X, Plus, Trash2, Upload } from 'lucide-react';
import { MenuItem, PortionOption, AddonOption } from '@/lib/types';
import { DishImage } from '../DishImage';

const PRESET_IMAGES = [
  { label: 'Party Jollof & Chicken', src: '/images/hero-jollof.jpg' },
  { label: 'Ofada & Ayamase', src: '/images/ofada-ayamase.jpg' },
  { label: 'Beef Suya Skewers', src: '/images/beef-suya.jpg' },
  { label: 'Wings & Small Chops', src: '/images/wings-small-chops.jpg' },
  { label: 'Burger & Shawarma', src: '/images/burger-shawarma.jpg' },
  { label: 'Chapman & Fresh Juice', src: '/images/chapman-juice.jpg' },
];

interface DishFormModalProps {
  isOpen: boolean;
  editingItem: MenuItem | null;
  categories: string[];
  onClose: () => void;
  onSave: (item: MenuItem) => void;
}

function DishFormInner({
  editingItem,
  categories,
  onClose,
  onSave,
}: {
  editingItem: MenuItem | null;
  categories: string[];
  onClose: () => void;
  onSave: (item: MenuItem) => void;
}) {
  const [name, setName] = useState(editingItem?.name ?? '');
  const [description, setDescription] = useState(
    editingItem?.description ?? ''
  );
  const [price, setPrice] = useState(
    editingItem ? String(editingItem.price) : '4500'
  );
  const [category, setCategory] = useState(
    editingItem?.category ?? (categories[0] || 'Nigerian Classics')
  );
  const [image, setImage] = useState(
    editingItem?.image ?? '/images/hero-jollof.jpg'
  );
  const [prepTime, setPrepTime] = useState(
    editingItem?.prepTime ?? '15–20 mins'
  );
  const [spiceLevel, setSpiceLevel] = useState<'Mild' | 'Medium' | 'Hot'>(
    editingItem?.spiceLevel ?? 'Medium'
  );
  const [available, setAvailable] = useState(editingItem?.available ?? true);
  const [featured, setFeatured] = useState(editingItem?.featured ?? false);
  const [portions, setPortions] = useState<PortionOption[]>(
    editingItem?.portions ?? [
      { id: 'reg', label: 'Regular Portion', priceDelta: 0 },
    ]
  );
  const [addons, setAddons] = useState<AddonOption[]>(
    editingItem?.addons ?? []
  );
  const [error, setError] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setError('Image file must be under 1.5MB for browser demo storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim()) {
      setError('Dish name is required.');
      return;
    }
    if (!description.trim()) {
      setError('Dish description is required.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Enter a valid price in Naira.');
      return;
    }

    const saved: MenuItem = {
      id: editingItem?.id || `dish-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      price: Math.round(numericPrice),
      category,
      image: image || '/images/hero-jollof.jpg',
      prepTime: prepTime.trim() || undefined,
      spiceLevel,
      available,
      featured,
      portions: portions.filter((p) => p.label.trim()),
      proteins: editingItem?.proteins ?? [],
      addons: addons.filter((a) => a.label.trim()),
    };
    onSave(saved);
    onClose();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-2xl max-h-[90vh] bg-white border border-[#252522]/15 rounded-xl overflow-hidden flex flex-col shadow-2xl"
    >
      <div className="px-6 py-4 border-b border-[#252522]/10 flex items-center justify-between">
        <h2
          id="dish-form-title"
          className="text-lg font-extrabold text-[#252522]"
        >
          {editingItem ? `Edit Dish: ${editingItem.name}` : 'Add New Menu Dish'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dish form"
          className="p-1.5 rounded-md hover:bg-[#F3EFE6] text-[#252522]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {error && (
          <div className="p-3 bg-[#C45E35]/10 border border-[#C45E35] rounded-lg text-xs font-semibold text-[#C45E35]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="admin-dish-name"
              className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
            >
              Dish Name *
            </label>
            <input
              id="admin-dish-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Smokehouse Jollof Bowl"
              className="w-full px-3.5 py-2.5 text-sm border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-dish-category"
              className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
            >
              Category *
            </label>
            <select
              id="admin-dish-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-dish-description"
            className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
          >
            Description *
          </label>
          <textarea
            id="admin-dish-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe ingredients, preparation, and sides..."
            className="w-full px-3.5 py-2.5 text-sm border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="admin-dish-price"
              className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
            >
              Base Price (₦) *
            </label>
            <input
              id="admin-dish-price"
              type="number"
              min={100}
              step={50}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-dish-prep"
              className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
            >
              Prep Time
            </label>
            <input
              id="admin-dish-prep"
              type="text"
              value={prepTime}
              onChange={(e) => setPrepTime(e.target.value)}
              placeholder="15–20 mins"
              className="w-full px-3.5 py-2.5 text-sm border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-dish-spice"
              className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
            >
              Spice Level
            </label>
            <select
              id="admin-dish-spice"
              value={spiceLevel}
              onChange={(e) =>
                setSpiceLevel(e.target.value as 'Mild' | 'Medium' | 'Hot')
              }
              className="w-full px-3.5 py-2.5 text-sm border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
            >
              <option value="Mild">Mild</option>
              <option value="Medium">Medium</option>
              <option value="Hot">Hot</option>
            </select>
          </div>
        </div>

        {/* Image Picker & Upload */}
        <div className="p-4 bg-[#F3EFE6]/60 border border-[#252522]/10 rounded-lg space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative w-20 h-16 rounded-md overflow-hidden bg-[#E7E0D3] shrink-0">
                <DishImage src={image} alt={name || 'Dish preview'} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#252522]">
                  Dish Photography
                </p>
                <p className="text-xs text-[#252522]/65">
                  Select a studio image or upload from your device.
                </p>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-[#252522]/20 rounded-md text-xs font-semibold cursor-pointer hover:border-[#252522] shrink-0">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Upload Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {PRESET_IMAGES.map((preset) => (
              <button
                key={preset.src}
                type="button"
                onClick={() => setImage(preset.src)}
                className={`relative aspect-[4/3] rounded overflow-hidden border-2 transition-colors ${
                  image === preset.src
                    ? 'border-[#C45E35]'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
                title={preset.label}
              >
                <DishImage src={preset.src} alt={preset.label} />
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
              className="w-4 h-4 accent-[#C45E35]"
            />
            <span>Available for order</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="w-4 h-4 accent-[#C45E35]"
            />
            <span>Featured on homepage</span>
          </label>
        </div>

        {/* Portions Configurator */}
        <div className="space-y-2 border-t border-[#252522]/10 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#79523B]">
              Portion Sizes
            </span>
            <button
              type="button"
              onClick={() =>
                setPortions((prev) => [
                  ...prev,
                  { id: `p-${Date.now()}`, label: '', priceDelta: 0 },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C45E35] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Portion</span>
            </button>
          </div>
          {portions.map((portion, idx) => (
            <div key={portion.id} className="flex items-center gap-2">
              <input
                type="text"
                value={portion.label}
                onChange={(e) =>
                  setPortions((prev) =>
                    prev.map((p, i) =>
                      i === idx ? { ...p, label: e.target.value } : p
                    )
                  )
                }
                placeholder="Portion label (e.g. Large Bowl)"
                className="flex-1 px-3 py-1.5 text-xs border border-[#252522]/20 rounded"
              />
              <input
                type="number"
                value={portion.priceDelta}
                onChange={(e) =>
                  setPortions((prev) =>
                    prev.map((p, i) =>
                      i === idx
                        ? { ...p, priceDelta: Number(e.target.value) || 0 }
                        : p
                    )
                  )
                }
                placeholder="+₦"
                className="w-24 px-3 py-1.5 text-xs font-mono border border-[#252522]/20 rounded"
              />
              <button
                type="button"
                onClick={() =>
                  setPortions((prev) => prev.filter((_, i) => i !== idx))
                }
                aria-label="Remove portion"
                className="p-1.5 text-[#252522]/50 hover:text-[#C45E35]"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        {/* Add-ons Configurator */}
        <div className="space-y-2 border-t border-[#252522]/10 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#79523B]">
              Optional Paid Add-ons
            </span>
            <button
              type="button"
              onClick={() =>
                setAddons((prev) => [
                  ...prev,
                  { id: `a-${Date.now()}`, label: '', price: 1000 },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C45E35] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Add-on</span>
            </button>
          </div>
          {addons.map((addon, idx) => (
            <div key={addon.id} className="flex items-center gap-2">
              <input
                type="text"
                value={addon.label}
                onChange={(e) =>
                  setAddons((prev) =>
                    prev.map((a, i) =>
                      i === idx ? { ...a, label: e.target.value } : a
                    )
                  )
                }
                placeholder="Add-on name (e.g. Sweet Plantain)"
                className="flex-1 px-3 py-1.5 text-xs border border-[#252522]/20 rounded"
              />
              <input
                type="number"
                value={addon.price}
                onChange={(e) =>
                  setAddons((prev) =>
                    prev.map((a, i) =>
                      i === idx
                        ? { ...a, price: Number(e.target.value) || 0 }
                        : a
                    )
                  )
                }
                placeholder="₦"
                className="w-24 px-3 py-1.5 text-xs font-mono border border-[#252522]/20 rounded"
              />
              <button
                type="button"
                onClick={() =>
                  setAddons((prev) => prev.filter((_, i) => i !== idx))
                }
                aria-label="Remove add-on"
                className="p-1.5 text-[#252522]/50 hover:text-[#C45E35]"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="px-6 py-4 bg-[#F3EFE6]/70 border-t border-[#252522]/10 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-semibold text-[#252522] border border-[#252522]/20 rounded-md hover:border-[#252522]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-5 py-2 bg-[#C45E35] hover:bg-[#A84D28] text-white text-xs font-bold uppercase tracking-wider rounded-md"
        >
          {editingItem ? 'Save Changes' : 'Create Dish'}
        </button>
      </div>
    </form>
  );
}

export function DishFormModal({
  isOpen,
  editingItem,
  categories,
  onClose,
  onSave,
}: DishFormModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#252522]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-form-title"
    >
      <DishFormInner
        key={editingItem?.id ?? 'new'}
        editingItem={editingItem}
        categories={categories}
        onClose={onClose}
        onSave={onSave}
      />
    </div>
  );
}
