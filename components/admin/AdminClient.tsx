'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ClipboardList,
  Settings,
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowLeft,
  Star,
  RotateCcw,
  Check,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import {
  computeAdminStats,
  filterMenuItems,
  formatNaira,
} from '@/lib/order-logic';
import { MenuItem, OrderStatus } from '@/lib/types';
import { DishImage } from '../DishImage';
import { DishFormModal } from './DishFormModal';

type AdminTab = 'overview' | 'menu' | 'orders' | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready for pickup',
  'Out for delivery',
  'Delivered',
  'Cancelled',
];

function getStatusBadgeClasses(status: OrderStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-[#C45E35]/12 text-[#C45E35] border-[#C45E35]/30';
    case 'Confirmed':
    case 'Preparing':
      return 'bg-[#79523B]/12 text-[#79523B] border-[#79523B]/30';
    case 'Ready for pickup':
    case 'Out for delivery':
    case 'Delivered':
      return 'bg-[#777653]/15 text-[#4D4D33] border-[#777653]/35';
    case 'Cancelled':
      return 'bg-[#252522]/10 text-[#252522]/65 border-[#252522]/20';
  }
}

export function AdminClient() {
  const {
    menuItems,
    categories,
    orders,
    storeConfig,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleItemAvailability,
    toggleItemFeatured,
    addCategory,
    deleteCategory,
    updateOrderStatus,
    updateStoreConfig,
    resetDemoData,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCatFilter, setMenuCatFilter] = useState('All');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<MenuItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Settings local form state
  const [announcementsText, setAnnouncementsText] = useState(
    storeConfig.announcements.join('\n')
  );
  const [deliveryFeeInput, setDeliveryFeeInput] = useState(
    String(storeConfig.deliveryFee)
  );
  const [whatsappInput, setWhatsappInput] = useState(storeConfig.whatsappNumber);
  const [addressInput, setAddressInput] = useState(storeConfig.sampleAddress);
  const [phoneInput, setPhoneInput] = useState(storeConfig.samplePhone);
  const [emailInput, setEmailInput] = useState(storeConfig.sampleEmail);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const stats = useMemo(
    () => computeAdminStats(menuItems, orders),
    [menuItems, orders]
  );

  const filteredMenu = useMemo(
    () => filterMenuItems(menuItems, menuCatFilter, menuSearch),
    [menuItems, menuCatFilter, menuSearch]
  );

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const handleOpenNewDish = () => {
    setEditingDish(null);
    setDishModalOpen(true);
  };

  const handleEditDish = (item: MenuItem) => {
    setEditingDish(item);
    setDishModalOpen(true);
  };

  const handleSaveDish = (item: MenuItem) => {
    if (editingDish) {
      updateMenuItem(item);
    } else {
      addMenuItem(item);
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    addCategory(newCategoryName.trim());
    setNewCategoryName('');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = announcementsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    updateStoreConfig({
      ...storeConfig,
      announcements:
        lines.length > 0 ? lines : storeConfig.announcements,
      deliveryFee: Math.max(0, Number(deliveryFeeInput) || 0),
      whatsappNumber: whatsappInput.trim() || storeConfig.whatsappNumber,
      sampleAddress: addressInput.trim() || storeConfig.sampleAddress,
      samplePhone: phoneInput.trim() || storeConfig.samplePhone,
      sampleEmail: emailInput.trim() || storeConfig.sampleEmail,
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'menu',
      label: 'Menu Management',
      icon: <UtensilsCrossed className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: <ClipboardList className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'settings',
      label: 'Store Settings',
      icon: <Settings className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3EFE6] text-[#252522] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#252522] text-[#F3EFE6] shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-white/10">
        <div className="p-5 border-b border-white/10 flex items-center justify-between lg:block">
          <div>
            <Link
              href="/"
              className="font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight text-white"
            >
              {storeConfig.brandName}
            </Link>
            <p className="text-[11px] uppercase tracking-widest text-[#F3EFE6]/60 mt-0.5">
              Admin Demo Workspace
            </p>
          </div>
          <Link
            href="/"
            className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3EFE6]/80 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Storefront</span>
          </Link>
        </div>

        <nav
          aria-label="Admin sections"
          className="p-3 flex lg:flex-col gap-1 overflow-x-auto"
        >
          {navItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#C45E35] text-white font-semibold'
                    : 'text-[#F3EFE6]/75 hover:bg-white/8 hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.id === 'orders' && stats.pendingOrders > 0 && (
                  <span className="ml-auto font-mono tabular-nums text-xs px-1.5 py-0.5 rounded bg-black/25 text-white">
                    {stats.pendingOrders}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-auto p-4 border-t border-white/10 space-y-2">
          <p className="text-xs text-[#F3EFE6]/60 leading-relaxed">
            Changes save to browser localStorage and update the public website
            immediately.
          </p>
          <Link
            href="/"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 bg-white/10 hover:bg-white/15 text-white text-xs font-semibold rounded-md transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-[#252522]/12 px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#777653] font-medium">
              TABLE &amp; FIRE /{' '}
              <span className="text-[#252522] font-semibold">
                {navItems.find((n) => n.id === activeTab)?.label}
              </span>
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#252522] mt-0.5">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/menu"
              className="px-4 py-2 text-xs font-semibold text-[#252522] border border-[#252522]/20 rounded-md hover:border-[#252522] whitespace-nowrap"
            >
              View Live Menu
            </Link>
            <button
              type="button"
              onClick={handleOpenNewDish}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C45E35] hover:bg-[#A84D28] text-white text-xs font-bold uppercase tracking-wider rounded-md whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Dish</span>
            </button>
          </div>
        </header>

        <div className="p-5 sm:p-8 space-y-8 flex-1">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="p-5 bg-white border border-[#252522]/12 rounded-xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#79523B]">
                    Total Menu Items
                  </p>
                  <p
                    data-testid="stat-total-items"
                    className="mt-2 font-mono tabular-nums text-3xl font-extrabold text-[#252522]"
                  >
                    {stats.totalItems}
                  </p>
                </div>
                <div className="p-5 bg-white border border-[#252522]/12 rounded-xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#777653]">
                    Available Dishes
                  </p>
                  <p
                    data-testid="stat-available-items"
                    className="mt-2 font-mono tabular-nums text-3xl font-extrabold text-[#252522]"
                  >
                    {stats.availableItems}
                  </p>
                </div>
                <div className="p-5 bg-white border border-[#252522]/12 rounded-xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#C45E35]">
                    Unavailable
                  </p>
                  <p
                    data-testid="stat-unavailable-items"
                    className="mt-2 font-mono tabular-nums text-3xl font-extrabold text-[#252522]"
                  >
                    {stats.unavailableItems}
                  </p>
                </div>
                <div className="p-5 bg-white border border-[#252522]/12 rounded-xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#C45E35]">
                    Pending Orders
                  </p>
                  <p
                    data-testid="stat-pending-orders"
                    className="mt-2 font-mono tabular-nums text-3xl font-extrabold text-[#252522]"
                  >
                    {stats.pendingOrders}
                  </p>
                </div>
                <div className="col-span-2 lg:col-span-1 p-5 bg-[#252522] text-white rounded-xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#F3EFE6]/70">
                    Demo Order Volume
                  </p>
                  <p className="mt-2 font-mono tabular-nums text-2xl font-extrabold">
                    {formatNaira(stats.totalRevenue)}
                  </p>
                </div>
              </div>

              {/* Recent Orders */}
              <section className="bg-white border border-[#252522]/12 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#252522]/10 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-[#252522]">
                    Recent Demonstration Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[#C45E35] hover:underline"
                  >
                    Manage all orders ({orders.length})
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F3EFE6]/70 text-xs uppercase tracking-wider text-[#79523B]">
                      <tr>
                        <th className="py-3 px-5 font-semibold">Order ID</th>
                        <th className="py-3 px-5 font-semibold">Customer</th>
                        <th className="py-3 px-5 font-semibold">Fulfilment</th>
                        <th className="py-3 px-5 font-semibold">Items</th>
                        <th className="py-3 px-5 font-semibold text-right">
                          Total
                        </th>
                        <th className="py-3 px-5 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#252522]/10">
                      {orders.slice(0, 6).map((order) => (
                        <tr key={order.id} className="hover:bg-[#F3EFE6]/35">
                          <td className="py-3.5 px-5 font-mono font-bold text-xs">
                            {order.id}
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-[#252522]">
                              {order.customer.customerName}
                            </p>
                            <p className="text-xs text-[#252522]/60">
                              {order.customer.phone}
                            </p>
                          </td>
                          <td className="py-3.5 px-5 text-xs capitalize">
                            {order.customer.orderType} · {order.customer.city}
                          </td>
                          <td className="py-3.5 px-5 text-xs text-[#252522]/80">
                            {order.items
                              .map((i) => `${i.name} ×${i.quantity}`)
                              .join(', ')}
                          </td>
                          <td className="py-3.5 px-5 font-mono tabular-nums font-bold text-right">
                            {formatNaira(order.total)}
                          </td>
                          <td className="py-3.5 px-5">
                            <select
                              aria-label={`Status for order ${order.id}`}
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(
                                  order.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              className={`text-xs font-semibold px-2.5 py-1.5 rounded border ${getStatusBadgeClasses(
                                order.status
                              )}`}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* MENU MANAGEMENT TAB */}
          {activeTab === 'menu' && (
            <div className="space-y-6">
              {/* Filter & Search Bar */}
              <div className="bg-white border border-[#252522]/12 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="w-4 h-4 text-[#252522]/50 absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="Filter admin menu items"
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    placeholder="Search dishes by name or description..."
                    className="w-full pl-9 pr-3 py-2 text-sm border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    aria-label="Filter by category"
                    value={menuCatFilter}
                    onChange={(e) => setMenuCatFilter(e.target.value)}
                    className="px-3 py-2 text-sm border border-[#252522]/20 rounded-lg bg-white"
                  >
                    <option value="All">All Categories ({menuItems.length})</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleOpenNewDish}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C45E35] hover:bg-[#A84D28] text-white text-xs font-bold uppercase tracking-wider rounded-lg"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>New Dish</span>
                  </button>
                </div>
              </div>

              {/* Dishes Table */}
              <div className="bg-white border border-[#252522]/12 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F3EFE6]/70 text-xs uppercase tracking-wider text-[#79523B]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Dish</th>
                        <th className="py-3 px-4 font-semibold">Category</th>
                        <th className="py-3 px-4 font-semibold text-right">
                          Price
                        </th>
                        <th className="py-3 px-4 font-semibold">Featured</th>
                        <th className="py-3 px-4 font-semibold">Availability</th>
                        <th className="py-3 px-4 font-semibold text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#252522]/10">
                      {filteredMenu.map((item) => (
                        <tr key={item.id} className="hover:bg-[#F3EFE6]/35">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="relative w-12 h-10 rounded overflow-hidden bg-[#E7E0D3] shrink-0">
                                <DishImage src={item.image} alt={item.name} />
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-[#252522] truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-[#252522]/60 line-clamp-1 max-w-xs">
                                  {item.description}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs font-medium text-[#79523B]">
                            {item.category}
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums font-bold text-right">
                            {formatNaira(item.price)}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => toggleItemFeatured(item.id)}
                              aria-label={`Toggle featured for ${item.name}`}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded border ${
                                item.featured
                                  ? 'bg-[#C45E35]/12 text-[#C45E35] border-[#C45E35]/35'
                                  : 'bg-white text-[#252522]/60 border-[#252522]/15'
                              }`}
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  item.featured ? 'fill-[#C45E35]' : ''
                                }`}
                                aria-hidden="true"
                              />
                              <span>{item.featured ? 'Featured' : 'Standard'}</span>
                            </button>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => toggleItemAvailability(item.id)}
                              aria-label={`Toggle availability for ${item.name}`}
                              className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors ${
                                item.available
                                  ? 'bg-[#777653]/15 text-[#4D4D33] border-[#777653]/35'
                                  : 'bg-[#252522]/10 text-[#252522]/60 border-[#252522]/25'
                              }`}
                            >
                              {item.available ? 'Available' : 'Unavailable'}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleEditDish(item)}
                                aria-label={`Edit ${item.name}`}
                                className="p-2 text-[#252522]/75 hover:text-[#C45E35] border border-[#252522]/15 rounded"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              {confirmDeleteId === item.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteMenuItem(item.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2.5 py-1.5 bg-[#C45E35] text-white text-xs font-bold rounded"
                                >
                                  Confirm Delete
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label={`Delete ${item.name}`}
                                  className="p-2 text-[#252522]/65 hover:text-[#C45E35] border border-[#252522]/15 rounded"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Category Management */}
              <div className="bg-white border border-[#252522]/12 rounded-xl p-6">
                <h2 className="text-base font-extrabold text-[#252522]">
                  Manage Menu Categories
                </h2>
                <p className="text-xs text-[#252522]/65 mt-1">
                  Add new categories or remove unused categories.
                </p>

                <form
                  onSubmit={handleAddCategory}
                  className="mt-4 flex flex-wrap gap-2"
                >
                  <input
                    type="text"
                    aria-label="New category name"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name..."
                    className="px-3.5 py-2 text-sm border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#252522] text-white text-xs font-bold uppercase tracking-wider rounded-lg"
                  >
                    Add Category
                  </button>
                </form>

                <div className="mt-4 flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const count = menuItems.filter(
                      (i) => i.category === cat
                    ).length;
                    return (
                      <div
                        key={cat}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F3EFE6] border border-[#252522]/15 rounded-md text-xs font-semibold"
                      >
                        <span>
                          {cat} ({count})
                        </span>
                        {count === 0 && (
                          <button
                            type="button"
                            onClick={() => deleteCategory(cat)}
                            aria-label={`Delete category ${cat}`}
                            className="text-[#C45E35] hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ORDERS MANAGEMENT TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                {['All', ...ORDER_STATUSES].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setOrderStatusFilter(status)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                      orderStatusFilter === status
                        ? 'bg-[#252522] text-[#F3EFE6]'
                        : 'bg-white border border-[#252522]/15 text-[#252522]/80 hover:border-[#252522]/40'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="p-12 bg-white border border-[#252522]/12 rounded-xl text-center">
                  <p className="text-base font-bold text-[#252522]">
                    No orders match this status
                  </p>
                  <p className="text-sm text-[#252522]/65 mt-1">
                    Place a demonstration order from the storefront or switch
                    filters.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <article
                      key={order.id}
                      className="bg-white border border-[#252522]/12 rounded-xl p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#252522]/10">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5 text-xs">
                            <span className="font-mono font-extrabold text-base text-[#252522]">
                              {order.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#79523B] font-semibold">
                              Demonstration Order
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#252522]/65">
                              {new Date(order.createdAt).toLocaleString('en-NG')}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-bold text-[#252522]">
                            {order.customer.customerName} ·{' '}
                            <span className="font-mono font-normal">
                              {order.customer.phone}
                            </span>
                            {order.customer.email
                              ? ` · ${order.customer.email}`
                              : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-mono tabular-nums text-lg font-extrabold text-[#252522]">
                            {formatNaira(order.total)}
                          </span>
                          <select
                            aria-label={`Change status for ${order.id}`}
                            value={order.status}
                            onChange={(e) =>
                              updateOrderStatus(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className={`text-xs font-bold px-3 py-2 rounded-md border ${getStatusBadgeClasses(
                              order.status
                            )}`}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 text-sm">
                        <div className="md:col-span-5 space-y-1.5 text-xs text-[#252522]/80">
                          <p className="font-bold uppercase tracking-wider text-[#79523B]">
                            Fulfilment Details
                          </p>
                          <p className="font-semibold text-sm text-[#252522] capitalize">
                            {order.customer.orderType} — {order.customer.city},{' '}
                            {order.customer.state}
                          </p>
                          {order.customer.orderType === 'delivery' ? (
                            <p>{order.customer.deliveryAddress}</p>
                          ) : (
                            <p>
                              Preferred Pickup:{' '}
                              <strong>{order.customer.pickupTime}</strong>
                            </p>
                          )}
                          {order.customer.specialInstructions && (
                            <p className="italic text-[#79523B]">
                              Note: {order.customer.specialInstructions}
                            </p>
                          )}
                        </div>

                        <div className="md:col-span-7">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#79523B] mb-2">
                            Ordered Meals
                          </p>
                          <ul className="space-y-2 text-xs">
                            {order.items.map((item) => (
                              <li
                                key={item.cartItemId}
                                className="flex items-start justify-between gap-4 pb-2 border-b border-[#252522]/8 last:border-b-0"
                              >
                                <div>
                                  <p className="font-bold text-sm text-[#252522]">
                                    {item.name} × {item.quantity}
                                  </p>
                                  <p className="text-[#252522]/70">
                                    {[
                                      item.portionLabel,
                                      item.proteinLabel,
                                      item.addonLabels.length > 0
                                        ? `Add-ons: ${item.addonLabels.join(', ')}`
                                        : null,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                  {item.specialInstructions && (
                                    <p className="italic text-[#79523B]">
                                      &ldquo;{item.specialInstructions}&rdquo;
                                    </p>
                                  )}
                                </div>
                                <span className="font-mono tabular-nums font-bold text-[#252522] shrink-0">
                                  {formatNaira(item.unitPrice * item.quantity)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STORE SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl space-y-6">
              <form
                onSubmit={handleSaveSettings}
                className="bg-white border border-[#252522]/12 rounded-xl p-6 space-y-5"
              >
                <div>
                  <h2 className="text-lg font-extrabold text-[#252522]">
                    Configurable Storefront Settings
                  </h2>
                  <p className="text-xs text-[#252522]/65 mt-1">
                    Update announcement bar messages, delivery fees, WhatsApp
                    number, and sample contact details.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="settings-announcements"
                    className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
                  >
                    Announcement Bar Messages (one per line)
                  </label>
                  <textarea
                    id="settings-announcements"
                    rows={3}
                    value={announcementsText}
                    onChange={(e) => setAnnouncementsText(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#252522]/20 rounded-lg focus:outline-none focus:border-[#C45E35]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="settings-delivery-fee"
                      className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
                    >
                      Delivery Charge (₦)
                    </label>
                    <input
                      id="settings-delivery-fee"
                      type="number"
                      min={0}
                      step={100}
                      value={deliveryFeeInput}
                      onChange={(e) => setDeliveryFeeInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#252522]/20 rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="settings-whatsapp"
                      className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
                    >
                      WhatsApp Order Number
                    </label>
                    <input
                      id="settings-whatsapp"
                      type="text"
                      value={whatsappInput}
                      onChange={(e) => setWhatsappInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#252522]/20 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="settings-address"
                    className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
                  >
                    Sample Demo Address
                  </label>
                  <input
                    id="settings-address"
                    type="text"
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#252522]/20 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="settings-phone"
                      className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
                    >
                      Sample Phone Line
                    </label>
                    <input
                      id="settings-phone"
                      type="text"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#252522]/20 rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="settings-email"
                      className="block text-xs font-bold uppercase tracking-wider text-[#252522]/75 mb-1"
                    >
                      Sample Contact Email
                    </label>
                    <input
                      id="settings-email"
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#252522]/20 rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C45E35] hover:bg-[#A84D28] text-white text-xs font-bold uppercase tracking-wider rounded-md"
                  >
                    {settingsSaved ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Saved to Storefront</span>
                      </>
                    ) : (
                      <span>Save Settings</span>
                    )}
                  </button>
                </div>
              </form>

              <div className="bg-white border border-[#252522]/12 rounded-xl p-6 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-extrabold text-[#252522]">
                    Reset Demonstration Data
                  </h3>
                  <p className="text-xs text-[#252522]/65 mt-0.5">
                    Restore the original 30 dishes, sample orders, and store
                    settings.
                  </p>
                </div>
                {confirmReset ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setConfirmReset(false);
                    }}
                    className="px-4 py-2 bg-[#C45E35] text-white text-xs font-bold uppercase tracking-wider rounded-md shrink-0"
                  >
                    Confirm Reset
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#252522]/20 hover:border-[#252522] text-xs font-bold rounded-md shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Demo</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <DishFormModal
        isOpen={dishModalOpen}
        editingItem={editingDish}
        categories={categories}
        onClose={() => setDishModalOpen(false)}
        onSave={handleSaveDish}
      />
    </div>
  );
}
