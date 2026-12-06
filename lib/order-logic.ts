import {
  CartItem,
  CheckoutFormInput,
  MenuItem,
  Order,
  OrderType,
  CustomisationSelection,
} from './types';

export function formatNaira(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `₦${rounded.toLocaleString('en-NG')}`;
}

export function calculateCustomisedUnitPrice(
  item: MenuItem,
  selection: CustomisationSelection
): number {
  let price = item.price;

  if (selection.portionId && item.portions.length > 0) {
    const portion = item.portions.find((p) => p.id === selection.portionId);
    if (portion) {
      price += portion.priceDelta;
    }
  }

  if (selection.proteinId && item.proteins.length > 0) {
    const protein = item.proteins.find((p) => p.id === selection.proteinId);
    if (protein) {
      price += protein.priceDelta;
    }
  }

  if (selection.addonIds.length > 0 && item.addons.length > 0) {
    for (const addonId of selection.addonIds) {
      const addon = item.addons.find((a) => a.id === addonId);
      if (addon) {
        price += addon.price;
      }
    }
  }

  return Math.max(0, price);
}

export function calculateCartTotals(
  items: CartItem[],
  orderType: OrderType,
  configuredDeliveryFee: number
): {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
} {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const deliveryFee =
    items.length === 0 ? 0 : orderType === 'delivery' ? configuredDeliveryFee : 0;
  const total = subtotal + deliveryFee;

  return {
    itemCount,
    subtotal,
    deliveryFee,
    total,
  };
}

export type CheckoutValidationErrors = Partial<
  Record<keyof CheckoutFormInput | 'cart', string>
>;

export function validateCheckoutForm(
  input: CheckoutFormInput,
  cartLength: number
): { valid: boolean; errors: CheckoutValidationErrors } {
  const errors: CheckoutValidationErrors = {};

  if (cartLength <= 0) {
    errors.cart = 'Your order bag is empty. Add at least one dish to continue.';
  }

  if (!input.customerName.trim() || input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  }

  const normalizedPhone = input.phone.replace(/[\s()-]/g, '');
  if (!normalizedPhone || !/^\+?\d{8,15}$/.test(normalizedPhone)) {
    errors.phone = 'Please enter a valid phone number (8–15 digits).';
  }

  if (input.email.trim()) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(input.email.trim())) {
      errors.email = 'Please enter a valid email address or leave it blank.';
    }
  }

  if (!input.state.trim()) {
    errors.state = 'Please select or enter a state.';
  }

  if (!input.city.trim()) {
    errors.city = 'Please enter your city or neighbourhood.';
  }

  if (input.orderType === 'delivery' && !input.deliveryAddress.trim()) {
    errors.deliveryAddress = 'Delivery address is required for delivery orders.';
  }

  if (input.orderType === 'pickup' && !input.pickupTime.trim()) {
    errors.pickupTime = 'Please choose a preferred pickup time.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateWhatsAppOrderMessage(order: Order): string {
  const lines: string[] = [];
  lines.push(`*TABLE & FIRE — DEMONSTRATION ORDER*`);
  lines.push(`Order ID: ${order.id}`);
  lines.push(`Date: ${new Date(order.createdAt).toLocaleString('en-NG')}`);
  lines.push(`_Note: Portfolio demonstration order. No real payment processed._`);
  lines.push('');
  lines.push(`*Customer Details*`);
  lines.push(`Name: ${order.customer.customerName}`);
  lines.push(`Phone: ${order.customer.phone}`);
  if (order.customer.email.trim()) {
    lines.push(`Email: ${order.customer.email.trim()}`);
  }
  lines.push(
    `Fulfilment: ${order.customer.orderType === 'delivery' ? 'Delivery' : 'Pickup'}`
  );
  lines.push(`Location: ${order.customer.city}, ${order.customer.state}`);
  if (order.customer.orderType === 'delivery') {
    lines.push(`Address: ${order.customer.deliveryAddress}`);
  } else {
    lines.push(`Preferred Pickup Time: ${order.customer.pickupTime}`);
  }
  if (order.customer.specialInstructions.trim()) {
    lines.push(`Order Notes: ${order.customer.specialInstructions.trim()}`);
  }

  lines.push('');
  lines.push(`*Ordered Meals*`);
  order.items.forEach((item, index) => {
    const lineTotal = item.unitPrice * item.quantity;
    lines.push(
      `${index + 1}. ${item.name} x${item.quantity} — ${formatNaira(lineTotal)} (${formatNaira(item.unitPrice)} each)`
    );
    const details: string[] = [];
    if (item.portionLabel) details.push(`Portion: ${item.portionLabel}`);
    if (item.proteinLabel) details.push(`Protein: ${item.proteinLabel}`);
    if (item.addonLabels.length > 0) {
      details.push(`Add-ons: ${item.addonLabels.join(', ')}`);
    }
    if (item.specialInstructions.trim()) {
      details.push(`Note: ${item.specialInstructions.trim()}`);
    }
    if (details.length > 0) {
      lines.push(`   ${details.join(' | ')}`);
    }
  });

  lines.push('');
  lines.push(`*Order Summary*`);
  lines.push(`Subtotal: ${formatNaira(order.subtotal)}`);
  lines.push(
    `Delivery Charge: ${
      order.deliveryFee > 0 ? formatNaira(order.deliveryFee) : '₦0 (Pickup)'
    }`
  );
  lines.push(`*Total: ${formatNaira(order.total)}*`);

  return lines.join('\n');
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/\D/g, '') || '2348000000123';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function filterMenuItems(
  items: MenuItem[],
  category: string,
  searchQuery: string
): MenuItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    const matchesCategory =
      !category || category === 'All' || item.category === category;
    if (!matchesCategory) return false;

    if (!normalizedQuery) return true;

    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function computeAdminStats(items: MenuItem[], orders: Order[]) {
  const totalItems = items.length;
  const availableItems = items.filter((item) => item.available).length;
  const unavailableItems = totalItems - availableItems;
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const activeOrders = orders.filter(
    (o) => !['Delivered', 'Cancelled'].includes(o.status)
  ).length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  return {
    totalItems,
    availableItems,
    unavailableItems,
    pendingOrders,
    activeOrders,
    totalRevenue,
  };
}
