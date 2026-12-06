import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calculateCustomisedUnitPrice,
  computeAdminStats,
  filterMenuItems,
  formatNaira,
  generateWhatsAppOrderMessage,
  validateCheckoutForm,
} from './order-logic';
import { INITIAL_MENU_ITEMS } from './seed-data';
import { CartItem, Order } from './types';

test('formatNaira formats amounts cleanly with ₦ and thousands separator', () => {
  assert.equal(formatNaira(4500), '₦4,500');
  assert.equal(formatNaira(0), '₦0');
  assert.equal(formatNaira(22750.4), '₦22,750');
});

test('calculateCustomisedUnitPrice adds portion, protein, and paid add-ons accurately', () => {
  const jollof = INITIAL_MENU_ITEMS.find((i) => i.id === 'dish-party-jollof')!;
  const price = calculateCustomisedUnitPrice(jollof, {
    portionId: 'large', // +1500
    proteinId: 'chicken', // +2200
    addonIds: ['addon-plantain', 'addon-coleslaw'], // +1200 + 900
    specialInstructions: 'Extra smoky',
  });
  assert.equal(price, 4500 + 1500 + 2200 + 1200 + 900);
});

test('calculateCartTotals applies delivery fee only for delivery orders with items', () => {
  const sampleItems: CartItem[] = [
    {
      cartItemId: 'c1',
      menuItemId: 'dish-beef-suya',
      name: 'Beef Suya',
      image: '/images/beef-suya.jpg',
      category: 'Grills & Barbecue',
      basePrice: 5200,
      unitPrice: 5600,
      quantity: 2,
      addonLabels: ['Extra Toasted Yaji Spice'],
      specialInstructions: '',
    },
  ];

  const deliveryTotals = calculateCartTotals(sampleItems, 'delivery', 1500);
  assert.equal(deliveryTotals.itemCount, 2);
  assert.equal(deliveryTotals.subtotal, 11200);
  assert.equal(deliveryTotals.deliveryFee, 1500);
  assert.equal(deliveryTotals.total, 12700);

  const pickupTotals = calculateCartTotals(sampleItems, 'pickup', 1500);
  assert.equal(pickupTotals.deliveryFee, 0);
  assert.equal(pickupTotals.total, 11200);

  const emptyTotals = calculateCartTotals([], 'delivery', 1500);
  assert.equal(emptyTotals.deliveryFee, 0);
  assert.equal(emptyTotals.total, 0);
});

test('validateCheckoutForm rejects invalid or incomplete inputs and accepts valid delivery/pickup', () => {
  const invalidDelivery = validateCheckoutForm(
    {
      customerName: '',
      phone: '123',
      email: 'not-an-email',
      orderType: 'delivery',
      state: '',
      city: '',
      deliveryAddress: '',
      pickupTime: '',
      specialInstructions: '',
    },
    1
  );
  assert.equal(invalidDelivery.valid, false);
  assert.ok(invalidDelivery.errors.customerName);
  assert.ok(invalidDelivery.errors.phone);
  assert.ok(invalidDelivery.errors.email);
  assert.ok(invalidDelivery.errors.deliveryAddress);

  const validPickup = validateCheckoutForm(
    {
      customerName: 'Adaeze Obi',
      phone: '08031234567',
      email: '',
      orderType: 'pickup',
      state: 'Lagos',
      city: 'Ikoyi',
      deliveryAddress: '',
      pickupTime: '5:30 PM',
      specialInstructions: 'Call on arrival',
    },
    1
  );
  assert.equal(validPickup.valid, true);
  assert.deepEqual(validPickup.errors, {});
});

test('generateWhatsAppOrderMessage includes customer, customisations, totals, and demo label', () => {
  const order: Order = {
    id: 'TF-9999',
    createdAt: '2026-12-05T14:00:00.000Z',
    status: 'Pending',
    customer: {
      customerName: 'Femi Adesina',
      phone: '08091234567',
      email: 'femi@example.com',
      orderType: 'delivery',
      state: 'Lagos',
      city: 'Yaba',
      deliveryAddress: '10 Demo Street, Yaba',
      pickupTime: '',
      specialInstructions: 'No onions',
    },
    items: [
      {
        cartItemId: 'c1',
        menuItemId: 'dish-party-jollof',
        name: 'Party Jollof Rice',
        image: '/images/hero-jollof.jpg',
        category: 'Nigerian Classics',
        basePrice: 4500,
        unitPrice: 7900,
        quantity: 2,
        portionLabel: 'Large Bowl',
        proteinLabel: 'Flame-Grilled Chicken',
        addonLabels: ['Sweet Fried Plantain (Dodo)'],
        specialInstructions: 'Hot pepper on side',
      },
    ],
    subtotal: 15800,
    deliveryFee: 1500,
    total: 17300,
    whatsappMessage: '',
    isDemoOrder: true,
  };

  const msg = generateWhatsAppOrderMessage(order);
  assert.match(msg, /DEMONSTRATION ORDER/);
  assert.match(msg, /TF-9999/);
  assert.match(msg, /Femi Adesina/);
  assert.match(msg, /Party Jollof Rice x2/);
  assert.match(msg, /Large Bowl/);
  assert.match(msg, /Sweet Fried Plantain/);
  assert.match(msg, /₦15,800/);
  assert.match(msg, /₦1,500/);
  assert.match(msg, /₦17,300/);
});

test('filterMenuItems and computeAdminStats work accurately', () => {
  assert.ok(INITIAL_MENU_ITEMS.length >= 25);
  const exactSuya = filterMenuItems(
    INITIAL_MENU_ITEMS,
    'Grills & Barbecue',
    'beef suya'
  );
  assert.equal(exactSuya.length, 1);
  assert.equal(exactSuya[0].name, 'Beef Suya');

  const allSuyaGrills = filterMenuItems(
    INITIAL_MENU_ITEMS,
    'Grills & Barbecue',
    'suya'
  );
  assert.equal(allSuyaGrills.length, 2);

  const stats = computeAdminStats(INITIAL_MENU_ITEMS, []);
  assert.equal(stats.totalItems, INITIAL_MENU_ITEMS.length);
  assert.equal(stats.availableItems + stats.unavailableItems, stats.totalItems);
});
