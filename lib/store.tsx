'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  CartItem,
  CheckoutFormInput,
  MenuItem,
  Order,
  OrderStatus,
  OrderType,
  StoreConfig,
} from './types';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_STORE_CONFIG,
  INITIAL_DEMO_ORDERS,
  INITIAL_MENU_ITEMS,
} from './seed-data';
import {
  calculateCartTotals,
  generateWhatsAppOrderMessage,
} from './order-logic';

const STORAGE_KEYS = {
  MENU: 'table_and_fire_menu_v1',
  CATEGORIES: 'table_and_fire_categories_v1',
  CART: 'table_and_fire_cart_v1',
  ORDERS: 'table_and_fire_orders_v1',
  CONFIG: 'table_and_fire_config_v1',
  ORDER_TYPE: 'table_and_fire_order_type_v1',
};

interface PersistedSnapshot {
  hydrated: boolean;
  menuItems: MenuItem[];
  categories: string[];
  cart: CartItem[];
  orders: Order[];
  storeConfig: StoreConfig;
  orderType: OrderType;
}

const SERVER_SNAPSHOT: PersistedSnapshot = {
  hydrated: false,
  menuItems: INITIAL_MENU_ITEMS,
  categories: DEFAULT_CATEGORIES,
  cart: [],
  orders: INITIAL_DEMO_ORDERS.map((o) => ({
    ...o,
    whatsappMessage: o.whatsappMessage || generateWhatsAppOrderMessage(o),
  })),
  storeConfig: DEFAULT_STORE_CONFIG,
  orderType: 'delivery',
};

let clientSnapshot: PersistedSnapshot = SERVER_SNAPSHOT;
let hasInitializedClient = false;
const listeners = new Set<() => void>();

function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function readAllFromStorage(): PersistedSnapshot {
  const storedOrders = safeReadStorage<Order[]>(
    STORAGE_KEYS.ORDERS,
    SERVER_SNAPSHOT.orders
  );
  return {
    hydrated: true,
    menuItems: safeReadStorage<MenuItem[]>(
      STORAGE_KEYS.MENU,
      INITIAL_MENU_ITEMS
    ),
    categories: safeReadStorage<string[]>(
      STORAGE_KEYS.CATEGORIES,
      DEFAULT_CATEGORIES
    ),
    cart: safeReadStorage<CartItem[]>(STORAGE_KEYS.CART, []),
    orders: storedOrders.map((o) =>
      o.whatsappMessage
        ? o
        : { ...o, whatsappMessage: generateWhatsAppOrderMessage(o) }
    ),
    storeConfig: safeReadStorage<StoreConfig>(
      STORAGE_KEYS.CONFIG,
      DEFAULT_STORE_CONFIG
    ),
    orderType: safeReadStorage<OrderType>(STORAGE_KEYS.ORDER_TYPE, 'delivery'),
  };
}

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function updateSnapshot(
  updater: (prev: PersistedSnapshot) => PersistedSnapshot
) {
  clientSnapshot = updater(clientSnapshot);
  emitChange();
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (typeof window !== 'undefined' && !hasInitializedClient) {
    hasInitializedClient = true;
    queueMicrotask(() => {
      clientSnapshot = readAllFromStorage();
      emitChange();
    });
  }

  const onStorage = () => {
    clientSnapshot = readAllFromStorage();
    emitChange();
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage);
    }
  };
}

function getSnapshot() {
  return clientSnapshot;
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

interface StoreContextValue {
  hydrated: boolean;
  menuItems: MenuItem[];
  categories: string[];
  cart: CartItem[];
  orders: Order[];
  storeConfig: StoreConfig;
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  customisingItem: MenuItem | null;
  openCustomiser: (item: MenuItem) => void;
  closeCustomiser: () => void;
  addToCart: (item: CartItem) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  cartTotals: {
    itemCount: number;
    subtotal: number;
    deliveryFee: number;
    total: number;
  };
  placeDemoOrder: (customer: CheckoutFormInput) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  addMenuItem: (item: MenuItem) => void;
  updateMenuItem: (item: MenuItem) => void;
  deleteMenuItem: (itemId: string) => void;
  toggleItemAvailability: (itemId: string) => void;
  toggleItemFeatured: (itemId: string) => void;
  addCategory: (name: string) => void;
  renameCategory: (oldName: string, newName: string) => void;
  deleteCategory: (name: string) => void;
  updateStoreConfig: (config: StoreConfig) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customisingItem, setCustomisingItem] = useState<MenuItem | null>(null);

  const setOrderType = useCallback((type: OrderType) => {
    safeWriteStorage(STORAGE_KEYS.ORDER_TYPE, type);
    updateSnapshot((prev) => ({ ...prev, orderType: type }));
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openCustomiser = useCallback((item: MenuItem) => {
    if (!item.available) return;
    setCustomisingItem(item);
  }, []);
  const closeCustomiser = useCallback(() => setCustomisingItem(null), []);

  const addToCart = useCallback((newItem: CartItem) => {
    updateSnapshot((prev) => {
      const existingIndex = prev.cart.findIndex(
        (item) =>
          item.menuItemId === newItem.menuItemId &&
          item.portionLabel === newItem.portionLabel &&
          item.proteinLabel === newItem.proteinLabel &&
          item.specialInstructions === newItem.specialInstructions &&
          JSON.stringify(item.addonLabels) ===
            JSON.stringify(newItem.addonLabels)
      );

      const nextCart =
        existingIndex > -1
          ? prev.cart.map((item, idx) =>
              idx === existingIndex
                ? { ...item, quantity: item.quantity + newItem.quantity }
                : item
            )
          : [...prev.cart, newItem];

      safeWriteStorage(STORAGE_KEYS.CART, nextCart);
      return { ...prev, cart: nextCart };
    });
  }, []);

  const updateCartQuantity = useCallback(
    (cartItemId: string, quantity: number) => {
      updateSnapshot((prev) => {
        const nextCart =
          quantity <= 0
            ? prev.cart.filter((item) => item.cartItemId !== cartItemId)
            : prev.cart.map((item) =>
                item.cartItemId === cartItemId ? { ...item, quantity } : item
              );
        safeWriteStorage(STORAGE_KEYS.CART, nextCart);
        return { ...prev, cart: nextCart };
      });
    },
    []
  );

  const removeFromCart = useCallback((cartItemId: string) => {
    updateSnapshot((prev) => {
      const nextCart = prev.cart.filter(
        (item) => item.cartItemId !== cartItemId
      );
      safeWriteStorage(STORAGE_KEYS.CART, nextCart);
      return { ...prev, cart: nextCart };
    });
  }, []);

  const clearCart = useCallback(() => {
    safeWriteStorage(STORAGE_KEYS.CART, []);
    updateSnapshot((prev) => ({ ...prev, cart: [] }));
  }, []);

  const cartTotals = useMemo(
    () =>
      calculateCartTotals(
        state.cart,
        state.orderType,
        state.storeConfig.deliveryFee
      ),
    [state.cart, state.orderType, state.storeConfig.deliveryFee]
  );

  const placeDemoOrder = useCallback(
    (customer: CheckoutFormInput): Order => {
      const totals = calculateCartTotals(
        state.cart,
        customer.orderType,
        state.storeConfig.deliveryFee
      );
      const orderId = `TF-${Math.floor(1050 + Math.random() * 8900)}`;
      const draftOrder: Order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        status: 'Pending',
        customer,
        items: [...state.cart],
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        total: totals.total,
        whatsappMessage: '',
        isDemoOrder: true,
      };
      const whatsappMessage = generateWhatsAppOrderMessage(draftOrder);
      const finalOrder: Order = { ...draftOrder, whatsappMessage };

      updateSnapshot((prev) => {
        const nextOrders = [finalOrder, ...prev.orders];
        safeWriteStorage(STORAGE_KEYS.ORDERS, nextOrders);
        safeWriteStorage(STORAGE_KEYS.CART, []);
        return { ...prev, orders: nextOrders, cart: [] };
      });

      return finalOrder;
    },
    [state.cart, state.storeConfig.deliveryFee]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      updateSnapshot((prev) => {
        const nextOrders = prev.orders.map((order) =>
          order.id === orderId ? { ...order, status } : order
        );
        safeWriteStorage(STORAGE_KEYS.ORDERS, nextOrders);
        return { ...prev, orders: nextOrders };
      });
    },
    []
  );

  const addMenuItem = useCallback((item: MenuItem) => {
    updateSnapshot((prev) => {
      const nextMenu = [item, ...prev.menuItems];
      safeWriteStorage(STORAGE_KEYS.MENU, nextMenu);
      return { ...prev, menuItems: nextMenu };
    });
  }, []);

  const updateMenuItem = useCallback((updated: MenuItem) => {
    updateSnapshot((prev) => {
      const nextMenu = prev.menuItems.map((item) =>
        item.id === updated.id ? updated : item
      );
      safeWriteStorage(STORAGE_KEYS.MENU, nextMenu);
      return { ...prev, menuItems: nextMenu };
    });
  }, []);

  const deleteMenuItem = useCallback((itemId: string) => {
    updateSnapshot((prev) => {
      const nextMenu = prev.menuItems.filter((item) => item.id !== itemId);
      safeWriteStorage(STORAGE_KEYS.MENU, nextMenu);
      return { ...prev, menuItems: nextMenu };
    });
  }, []);

  const toggleItemAvailability = useCallback((itemId: string) => {
    updateSnapshot((prev) => {
      const nextMenu = prev.menuItems.map((item) =>
        item.id === itemId ? { ...item, available: !item.available } : item
      );
      safeWriteStorage(STORAGE_KEYS.MENU, nextMenu);
      return { ...prev, menuItems: nextMenu };
    });
  }, []);

  const toggleItemFeatured = useCallback((itemId: string) => {
    updateSnapshot((prev) => {
      const nextMenu = prev.menuItems.map((item) =>
        item.id === itemId ? { ...item, featured: !item.featured } : item
      );
      safeWriteStorage(STORAGE_KEYS.MENU, nextMenu);
      return { ...prev, menuItems: nextMenu };
    });
  }, []);

  const addCategory = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    updateSnapshot((prev) => {
      if (prev.categories.includes(trimmed)) return prev;
      const nextCategories = [...prev.categories, trimmed];
      safeWriteStorage(STORAGE_KEYS.CATEGORIES, nextCategories);
      return { ...prev, categories: nextCategories };
    });
  }, []);

  const renameCategory = useCallback((oldName: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed || oldName === trimmed) return;
    updateSnapshot((prev) => {
      const nextCategories = prev.categories.map((cat) =>
        cat === oldName ? trimmed : cat
      );
      const nextMenu = prev.menuItems.map((item) =>
        item.category === oldName ? { ...item, category: trimmed } : item
      );
      safeWriteStorage(STORAGE_KEYS.CATEGORIES, nextCategories);
      safeWriteStorage(STORAGE_KEYS.MENU, nextMenu);
      return { ...prev, categories: nextCategories, menuItems: nextMenu };
    });
  }, []);

  const deleteCategory = useCallback((name: string) => {
    updateSnapshot((prev) => {
      const nextCategories = prev.categories.filter((cat) => cat !== name);
      safeWriteStorage(STORAGE_KEYS.CATEGORIES, nextCategories);
      return { ...prev, categories: nextCategories };
    });
  }, []);

  const updateStoreConfig = useCallback((config: StoreConfig) => {
    safeWriteStorage(STORAGE_KEYS.CONFIG, config);
    updateSnapshot((prev) => ({ ...prev, storeConfig: config }));
  }, []);

  const resetDemoData = useCallback(() => {
    safeWriteStorage(STORAGE_KEYS.MENU, INITIAL_MENU_ITEMS);
    safeWriteStorage(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    safeWriteStorage(STORAGE_KEYS.ORDERS, SERVER_SNAPSHOT.orders);
    safeWriteStorage(STORAGE_KEYS.CONFIG, DEFAULT_STORE_CONFIG);
    safeWriteStorage(STORAGE_KEYS.CART, []);
    updateSnapshot(() => ({
      ...SERVER_SNAPSHOT,
      hydrated: true,
    }));
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      hydrated: state.hydrated,
      menuItems: state.menuItems,
      categories: state.categories,
      cart: state.cart,
      orders: state.orders,
      storeConfig: state.storeConfig,
      orderType: state.orderType,
      setOrderType,
      isCartOpen,
      openCart,
      closeCart,
      customisingItem,
      openCustomiser,
      closeCustomiser,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      cartTotals,
      placeDemoOrder,
      updateOrderStatus,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      toggleItemAvailability,
      toggleItemFeatured,
      addCategory,
      renameCategory,
      deleteCategory,
      updateStoreConfig,
      resetDemoData,
    }),
    [
      state,
      setOrderType,
      isCartOpen,
      openCart,
      closeCart,
      customisingItem,
      openCustomiser,
      closeCustomiser,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      cartTotals,
      placeDemoOrder,
      updateOrderStatus,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      toggleItemAvailability,
      toggleItemFeatured,
      addCategory,
      renameCategory,
      deleteCategory,
      updateStoreConfig,
      resetDemoData,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
