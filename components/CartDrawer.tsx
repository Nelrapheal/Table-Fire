'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowLeft,
  Copy,
  Check,
  ExternalLink,
  Truck,
  Store,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import {
  buildWhatsAppUrl,
  formatNaira,
  validateCheckoutForm,
  CheckoutValidationErrors,
} from '@/lib/order-logic';
import { CheckoutFormInput, Order } from '@/lib/types';
import { DishImage } from './DishImage';

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    cart,
    cartTotals,
    orderType,
    setOrderType,
    updateCartQuantity,
    removeFromCart,
    storeConfig,
    placeDemoOrder,
  } = useStore();

  const [step, setStep] = useState<DrawerStep>('cart');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [form, setForm] = useState<CheckoutFormInput>({
    customerName: '',
    phone: '',
    email: '',
    orderType: 'delivery',
    state: 'Lagos',
    city: '',
    deliveryAddress: '',
    pickupTime: 'As soon as ready (20–30 mins)',
    specialInstructions: '',
  });

  const handleClose = useCallback(() => {
    setErrors({});
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    closeCart();
  }, [step, closeCart]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, handleClose]);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submissionForm: CheckoutFormInput = { ...form, orderType };
    const validation = validateCheckoutForm(submissionForm, cart.length);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    const order = placeDemoOrder(submissionForm);
    setConfirmedOrder(order);
    setStep('confirmed');
  };

  const handleCopyWhatsApp = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Order bag and checkout"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#252522]/60 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="relative z-10 w-full max-w-md bg-[#F3EFE6] text-[#252522] h-full flex flex-col shadow-2xl border-l border-[#252522]/15"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-white border-b border-[#252522]/12 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    aria-label="Back to bag"
                    className="p-1.5 -ml-1.5 rounded-md hover:bg-[#F3EFE6] text-[#252522]"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <h2 className="text-lg font-extrabold tracking-tight">
                  {step === 'cart' && `Your Order (${cartTotals.itemCount})`}
                  {step === 'checkout' && 'Checkout Details'}
                  {step === 'confirmed' && 'Demonstration Order Ready'}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close order drawer"
                className="w-9 h-9 rounded-md flex items-center justify-center hover:bg-[#F3EFE6] text-[#252522]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {step === 'cart' && (
                <>
                  {cart.length === 0 ? (
                    <div className="py-16 text-center flex flex-col items-center">
                      <div className="w-14 h-14 rounded-full bg-white border border-[#252522]/12 flex items-center justify-center mb-4 text-[#79523B]">
                        <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-lg font-bold text-[#252522]">
                        Your order bag is empty
                      </h3>
                      <p className="mt-2 text-sm text-[#252522]/70 max-w-xs">
                        Explore our Nigerian classics, suya grills, and comfort
                        plates to start building your meal.
                      </p>
                      <Link
                        href="/menu"
                        onClick={handleClose}
                        className="mt-6 inline-flex items-center justify-center px-5 py-2.5 bg-[#C45E35] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#A84D28]"
                      >
                        Browse Menu
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Delivery vs Pickup Switch */}
                      <div className="grid grid-cols-2 gap-2 p-1 bg-white border border-[#252522]/12 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setOrderType('delivery')}
                          className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-md transition-colors ${
                            orderType === 'delivery'
                              ? 'bg-[#252522] text-[#F3EFE6]'
                              : 'text-[#252522]/70 hover:text-[#252522]'
                          }`}
                        >
                          <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delivery</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setOrderType('pickup')}
                          className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-md transition-colors ${
                            orderType === 'pickup'
                              ? 'bg-[#252522] text-[#F3EFE6]'
                              : 'text-[#252522]/70 hover:text-[#252522]'
                          }`}
                        >
                          <Store className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pickup (Free)</span>
                        </button>
                      </div>

                      {/* Item list */}
                      <ul className="space-y-3">
                        {cart.map((item) => (
                          <li
                            key={item.cartItemId}
                            className="bg-white border border-[#252522]/12 rounded-lg p-3.5 flex gap-3.5"
                          >
                            <div className="relative w-16 h-16 rounded-md overflow-hidden shrink-0 bg-[#E7E0D3]">
                              <DishImage src={item.image} alt={item.name} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-bold text-[#252522] leading-snug">
                                  {item.name}
                                </h3>
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(item.cartItemId)}
                                  aria-label={`Remove ${item.name}`}
                                  className="text-[#252522]/45 hover:text-[#C45E35] p-1 shrink-0"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>

                              <div className="mt-1 space-y-0.5 text-xs text-[#252522]/70">
                                {item.portionLabel && <p>{item.portionLabel}</p>}
                                {item.proteinLabel && <p>{item.proteinLabel}</p>}
                                {item.addonLabels.length > 0 && (
                                  <p>+ {item.addonLabels.join(', ')}</p>
                                )}
                                {item.specialInstructions && (
                                  <p className="italic text-[#79523B]">
                                    Note: {item.specialInstructions}
                                  </p>
                                )}
                              </div>

                              <div className="mt-3 flex items-center justify-between">
                                <div className="inline-flex items-center border border-[#252522]/15 rounded-md">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQuantity(
                                        item.cartItemId,
                                        item.quantity - 1
                                      )
                                    }
                                    aria-label={`Decrease quantity for ${item.name}`}
                                    className="w-7 h-7 flex items-center justify-center hover:bg-[#F3EFE6]"
                                  >
                                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="w-7 text-center font-mono tabular-nums text-xs font-bold">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQuantity(
                                        item.cartItemId,
                                        item.quantity + 1
                                      )
                                    }
                                    aria-label={`Increase quantity for ${item.name}`}
                                    className="w-7 h-7 flex items-center justify-center hover:bg-[#F3EFE6]"
                                  >
                                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                                <span className="font-mono tabular-nums text-sm font-bold text-[#252522]">
                                  {formatNaira(item.unitPrice * item.quantity)}
                                </span>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              {step === 'checkout' && (
                <form
                  id="checkout-form"
                  onSubmit={handleCheckoutSubmit}
                  noValidate
                  className="space-y-4"
                >
                  <div className="p-3 bg-[#777653]/12 border border-[#777653]/30 rounded-lg text-xs text-[#252522]">
                    <strong>Portfolio Demonstration Notice:</strong> This
                    checkout generates a formatted WhatsApp order and logs a
                    demonstration order in the Admin Dashboard. No real payment
                    is collected.
                  </div>

                  {/* Fulfilment Switch */}
                  <div className="grid grid-cols-2 gap-2 p-1 bg-white border border-[#252522]/12 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setOrderType('delivery')}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-md transition-colors ${
                        orderType === 'delivery'
                          ? 'bg-[#252522] text-[#F3EFE6]'
                          : 'text-[#252522]/70 hover:text-[#252522]'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delivery</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType('pickup')}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-md transition-colors ${
                        orderType === 'pickup'
                          ? 'bg-[#252522] text-[#F3EFE6]'
                          : 'text-[#252522]/70 hover:text-[#252522]'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pickup</span>
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#252522]/80 mb-1"
                    >
                      Full Name *
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      value={form.customerName}
                      onChange={(e) =>
                        setForm({ ...form, customerName: e.target.value })
                      }
                      placeholder="e.g. Chinedu Eze"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-[#C45E35] font-medium">
                        {errors.customerName}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#252522]/80 mb-1"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                        placeholder="0803 000 1234"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-[#C45E35] font-medium">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-email"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#252522]/80 mb-1"
                      >
                        Email (Optional)
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-[#C45E35] font-medium">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="checkout-state"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#252522]/80 mb-1"
                      >
                        State *
                      </label>
                      <select
                        id="checkout-state"
                        value={form.state}
                        onChange={(e) =>
                          setForm({ ...form, state: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                      >
                        <option value="Lagos">Lagos</option>
                        <option value="Abuja FCT">Abuja FCT</option>
                        <option value="Rivers">Rivers</option>
                        <option value="Oyo">Oyo</option>
                        <option value="Ogun">Ogun</option>
                        <option value="Enugu">Enugu</option>
                      </select>
                      {errors.state && (
                        <p className="mt-1 text-xs text-[#C45E35] font-medium">
                          {errors.state}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-city"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#252522]/80 mb-1"
                      >
                        City / Area *
                      </label>
                      <input
                        id="checkout-city"
                        type="text"
                        value={form.city}
                        onChange={(e) =>
                          setForm({ ...form, city: e.target.value })
                        }
                        placeholder="e.g. Lekki, Yaba, Wuse"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                      />
                      {errors.city && (
                        <p className="mt-1 text-xs text-[#C45E35] font-medium">
                          {errors.city}
                        </p>
                      )}
                    </div>
                  </div>

                  {orderType === 'delivery' ? (
                    <div>
                      <label
                        htmlFor="checkout-address"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#252522]/80 mb-1"
                      >
                        Delivery Street Address *
                      </label>
                      <textarea
                        id="checkout-address"
                        rows={2}
                        value={form.deliveryAddress}
                        onChange={(e) =>
                          setForm({ ...form, deliveryAddress: e.target.value })
                        }
                        placeholder="House number, street name, nearest landmark..."
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                      />
                      {errors.deliveryAddress && (
                        <p className="mt-1 text-xs text-[#C45E35] font-medium">
                          {errors.deliveryAddress}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="checkout-pickup-time"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#252522]/80 mb-1"
                      >
                        Preferred Pickup Time *
                      </label>
                      <select
                        id="checkout-pickup-time"
                        value={form.pickupTime}
                        onChange={(e) =>
                          setForm({ ...form, pickupTime: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                      >
                        <option value="As soon as ready (20–30 mins)">
                          As soon as ready (20–30 mins)
                        </option>
                        <option value="In 45 minutes">In 45 minutes</option>
                        <option value="In 1 hour">In 1 hour</option>
                        <option value="5:30 PM Today">5:30 PM Today</option>
                        <option value="7:00 PM Today">7:00 PM Today</option>
                        <option value="8:30 PM Today">8:30 PM Today</option>
                      </select>
                      {errors.pickupTime && (
                        <p className="mt-1 text-xs text-[#C45E35] font-medium">
                          {errors.pickupTime}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="checkout-notes"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#252522]/80 mb-1"
                    >
                      Special Instructions (Optional)
                    </label>
                    <textarea
                      id="checkout-notes"
                      rows={2}
                      value={form.specialInstructions}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          specialInstructions: e.target.value,
                        })
                      }
                      placeholder="Gate code, cutlery preference, spice notes..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                    />
                  </div>
                </form>
              )}

              {step === 'confirmed' && confirmedOrder && (
                <div className="space-y-4">
                  <div className="p-4 bg-white border border-[#777653]/40 rounded-lg">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#777653]">
                      Demonstration Order Logged · No Payment Charged
                    </p>
                    <h3 className="mt-1 text-xl font-extrabold text-[#252522]">
                      Order {confirmedOrder.id}
                    </h3>
                    <p className="mt-1 text-sm text-[#252522]/75">
                      Your demonstration order has been recorded and sent to the
                      Admin Dashboard. Send the formatted summary via WhatsApp
                      below.
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#79523B]">
                        Generated WhatsApp Message
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyWhatsApp}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C45E35] hover:underline"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy Text</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre
                      data-testid="whatsapp-message-preview"
                      className="p-3.5 bg-[#252522] text-[#F3EFE6] text-xs font-mono whitespace-pre-wrap rounded-lg leading-relaxed max-h-64 overflow-y-auto"
                    >
                      {confirmedOrder.whatsappMessage}
                    </pre>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 pt-2">
                    <a
                      href={buildWhatsAppUrl(
                        storeConfig.whatsappNumber,
                        confirmedOrder.whatsappMessage
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 px-4 bg-[#252522] hover:bg-[#383834] text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Open in WhatsApp</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>

                    <Link
                      href="/admin"
                      onClick={handleClose}
                      className="w-full py-3 px-4 bg-white border border-[#252522]/20 hover:border-[#252522] text-[#252522] text-sm font-semibold rounded-lg text-center transition-colors"
                    >
                      View Order in Admin Dashboard
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Totals & Action */}
            {step !== 'confirmed' && cart.length > 0 && (
              <div className="p-5 bg-white border-t border-[#252522]/12 space-y-3 shrink-0">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#252522]/75">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums font-medium text-[#252522]">
                      {formatNaira(cartTotals.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#252522]/75">
                    <span>
                      {orderType === 'delivery'
                        ? 'Delivery Charge'
                        : 'Pickup Charge'}
                    </span>
                    <span className="font-mono tabular-nums font-medium text-[#252522]">
                      {orderType === 'delivery'
                        ? formatNaira(cartTotals.deliveryFee)
                        : '₦0'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#252522]/10 flex justify-between text-base font-extrabold text-[#252522]">
                    <span>Total (Demo)</span>
                    <span className="font-mono tabular-nums">
                      {formatNaira(cartTotals.total)}
                    </span>
                  </div>
                </div>

                {step === 'cart' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full py-3.5 px-5 bg-[#C45E35] hover:bg-[#A84D28] text-white text-sm font-semibold uppercase tracking-wider rounded-lg transition-colors"
                  >
                    Proceed to Checkout
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="checkout-form"
                    className="w-full py-3.5 px-5 bg-[#C45E35] hover:bg-[#A84D28] text-white text-sm font-semibold uppercase tracking-wider rounded-lg transition-colors"
                  >
                    Place Demonstration Order
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
