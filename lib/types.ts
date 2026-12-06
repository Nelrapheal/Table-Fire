export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for pickup'
  | 'Out for delivery'
  | 'Delivered'
  | 'Cancelled';

export type OrderType = 'delivery' | 'pickup';

export interface PortionOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface ProteinOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface AddonOption {
  id: string;
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  available: boolean;
  featured: boolean;
  prepTime?: string;
  spiceLevel?: 'Mild' | 'Medium' | 'Hot';
  portions: PortionOption[];
  proteins: ProteinOption[];
  addons: AddonOption[];
}

export interface CustomisationSelection {
  portionId?: string;
  proteinId?: string;
  addonIds: string[];
  specialInstructions: string;
}

export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  name: string;
  image: string;
  category: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  portionLabel?: string;
  proteinLabel?: string;
  addonLabels: string[];
  specialInstructions: string;
}

export interface CheckoutFormInput {
  customerName: string;
  phone: string;
  email: string;
  orderType: OrderType;
  state: string;
  city: string;
  deliveryAddress: string;
  pickupTime: string;
  specialInstructions: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customer: CheckoutFormInput;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  whatsappMessage: string;
  isDemoOrder: true;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface StoreConfig {
  brandName: string;
  tagline: string;
  announcements: string[];
  deliveryFee: number;
  whatsappNumber: string;
  samplePhone: string;
  sampleEmail: string;
  sampleAddress: string;
  sampleCityState: string;
  openingHours: {
    days: string;
    hours: string;
  }[];
  deliveryInfo: string;
  pickupInfo: string;
  faqs: FAQItem[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  city: string;
  quote: string;
  favouriteDish: string;
}
