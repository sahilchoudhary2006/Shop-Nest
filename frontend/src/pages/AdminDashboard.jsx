import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Box,
  DollarSign,
  Edit3,
  Eye,
  PackageOpen,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Users,
} from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import BackButton from '../components/BackButton';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { TableSkeleton } from '../components/Loading';
import ProductFormModal from '../components/admin/ProductFormModal';
import OrderDetailsModal from '../components/admin/OrderDetailsModal';
import { getAdminStats } from '../services/analyticsService';
import { deleteProduct, getProducts } from '../services/productService';
import { getAllOrders, updateOrderStatus } from '../services/orderService';
import { getAllUsers } from '../services/authService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';

const ORDER_STATUSES = ['Pending', 'Shipped', 'Delivered'];

const normalizeOrderStatus = (status) => {
  const match = ORDER_STATUSES.find(
    (s) => s.toLowerCase() === String(status || 'Pending').trim().toLowerCase()
  );
  return match || 'Pending';
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
  });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Order modal & status update state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, productsRes, ordersRes, usersRes] = await Promise.all([
        getAdminStats(),
        getProducts(),
        getAllOrders(),
        getAllUsers(),
      ]);
      setStats(statsRes);
      setProducts(productsRes);
      setOrders(ordersRes);
      setUsers(usersRes);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load admin dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const showNotice = (msg) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 3000);
  };

  // Real data derived visualizations
  const topOrderedProducts = useMemo(() => {
    const map = new Map();
    for (const order of orders) {
      for (const entry of order.products || []) {
        const prod = entry.product;
        if (!prod?._id) continue;
        const current = map.get(prod._id) || { name: prod.name, units: 0 };
        current.units += Number(entry.quantity || 0);
        map.set(prod._id, current);
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.units - a.units)
      .slice(0, 5);
  }, [orders]);

  const maxOrderedUnits = useMemo(
    () => Math.max(1, ...topOrderedProducts.map((p) => p.units)),
    [topOrderedProducts]
  );

  const statusBreakdown = useMemo(() => {
    const counts = { Pending: 0, Shipped: 0, Delivered: 0 };
    for (const o of orders) {
      const key = String(o.status || 'Pending').trim().toLowerCase();
      if (key === 'delivered') counts.Delivered += 1;
      else if (key === 'shipped') counts.Shipped += 1;
      else counts.Pending += 1;
    }
    const total = Math.max(1, orders.length);
    return [
      { label: 'Pending', count: counts.Pending, pct: Math.round((counts.Pending / total) * 100), color: '#C27D1A' },
      { label: 'Shipped', count: counts.Shipped, pct: Math.round((counts.Shipped / total) * 100), color: '#B8863B' },
      { label: 'Delivered', count: counts.Delivered, pct: Math.round((counts.Delivered / total) * 100), color: '#1E7E5A' },
    ];
  }, [orders]);

  // Filtered lists
  const availableCategories = useMemo(() => {
    const unique = new Map();
    products.forEach((p) => {
      const cat = p.category?.trim();
      if (cat && !unique.has(cat.toLowerCase())) {
        unique.set(cat.toLowerCase(), cat);
      }
    });
    return Array.from(unique.values());
  }, [products]);

  const q = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    if (!q) return products;
    return products.filter((p) =>
      `${p.name || ''} ${p.category || ''}`.toLowerCase().includes(q)
    );
  }, [products, q]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== 'All') {
        if (String(o.status || '').toLowerCase() !== orderStatusFilter.toLowerCase()) {
          return false;
        }
      }
      if (!q) return true;
      return `${o._id || ''} ${o.user?.name || ''} ${o.user?.email || ''} ${o.paymentId || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [orders, orderStatusFilter, q]);

  const filteredUsers = useMemo(() => {
    if (!q) return users;
    return users.filter((u) =>
      `${u.name || ''} ${u.email || ''} ${u.role || ''}`.toLowerCase().includes(q)
    );
  }, [users, q]);

  // Handlers
  const handleProductSaved = (savedProduct, wasEdit) => {
    if (wasEdit) {
      setProducts((prev) => prev.map((p) => (p._id === savedProduct._id ? savedProduct : p)));
      showNotice(`Updated "${savedProduct.name}".`);
    } else {
      setProducts((prev) => [savedProduct, ...prev]);
      setStats((prev) => ({ ...prev, totalProducts: prev.totalProducts + 1 }));
      showNotice(`Created "${savedProduct.name}".`);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setDeletingId(product._id);
    setError('');
    try {
      await deleteProduct(product._id);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      setStats((prev) => ({ ...prev, totalProducts: Math.max(0, prev.totalProducts - 1) }));
      showNotice(`Deleted "${product.name}".`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete product.'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    setUpdatingOrderId(orderId);
    setError('');
    try {
      const res = await updateOrderStatus(orderId, nextStatus);
      const updated = res.order;
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: updated.status } : o))
      );
      setSelectedOrder((prev) =>
        prev && prev._id === orderId ? { ...prev, status: updated.status } : prev
      );
      showNotice(`Order status updated to ${updated.status}.`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update order status.'));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      accentBg: 'bg-[#1E7E5A]/10 text-[#1E7E5A]',
    },
    {
      label: 'Total Orders',
      value: String(stats.totalOrders ?? 0),
      icon: ShoppingBag,
      accentBg: 'bg-[#B8863B]/15 text-[#9F722F]',
    },
    {
      label: 'Total Products',
      value: String(stats.totalProducts ?? 0),
      icon: Box,
      accentBg: 'bg-[#141413]/10 text-[#141413]',
    },
    {
      label: 'Registered Customers',
      value: String(stats.totalUsers ?? 0),
      icon: Users,
      accentBg: 'bg-[#5C5A55]/15 text-[#5C5A55]',
    },
  ];

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Page Title & Quick Actions */}
      {activeTab !== 'overview' && (
        <div className="mb-2">
          <BackButton
            label="Back to Overview"
            onClick={() => setActiveTab('overview')}
          />
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl font-semibold text-[#141413] sm:text-3xl">
            {activeTab === 'overview'
              ? 'Dashboard Overview'
              : activeTab === 'products'
                ? 'Products Management'
                : activeTab === 'orders'
                  ? 'Orders Management'
                  : 'Users Directory'}
          </h1>
          <p className="mt-1 text-xs text-[#5C5A55]">
            Live store metrics, inventory, order fulfillment, and customer records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadDashboardData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E4DD] bg-white px-4 py-2 text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setProductModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2926]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {actionNotice && (
        <div className="mb-5 rounded-xl border border-[#1E7E5A]/30 bg-[#1E7E5A]/10 px-4 py-3 text-xs font-semibold text-[#1E7E5A]">
          {actionNotice}
        </div>
      )}

      {error && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#C43C35]/30 bg-[#C43C35]/5 px-4 py-3 text-xs font-medium text-[#C43C35]">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={loadDashboardData} className="underline">
            Retry
          </button>
        </div>
      )}

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpiCards.map(({ label, value, icon: Icon, accentBg }) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-2xl border border-[#E7E4DD] bg-white p-5"
              >
                <div>
                  <p className="text-xs font-medium text-[#5C5A55]">{label}</p>
                  <p className="tabular-nums mt-2 text-2xl font-semibold text-[#141413]">
                    {loading ? '—' : value}
                  </p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accentBg}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            ))}
          </div>

          {/* Analytics Visuals */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Top Ordered Products (Real Order Aggregation) */}
            <div className="rounded-2xl border border-[#E7E4DD] bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#141413]">Top Ordered Products</h2>
                <span className="text-[11px] text-[#8C8982]">Based on live orders</span>
              </div>

              {topOrderedProducts.length === 0 ? (
                <div className="flex h-48 items-center justify-center text-xs text-[#8C8982]">
                  No order volume recorded yet.
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {topOrderedProducts.map((item) => {
                    const widthPct = Math.max(8, Math.round((item.units / maxOrderedUnits) * 100));
                    return (
                      <div key={item.name}>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="truncate font-medium text-[#141413]">{item.name}</span>
                          <span className="tabular-nums font-semibold text-[#5C5A55]">
                            {item.units} unit{item.units === 1 ? '' : 's'}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F2EFE9]">
                          <div
                            className="h-full rounded-full bg-[#141413]"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Order Status Breakdown */}
            <div className="rounded-2xl border border-[#E7E4DD] bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#141413]">Order Status Breakdown</h2>
                <span className="tabular-nums text-[11px] text-[#8C8982]">
                  {orders.length} total
                </span>
              </div>

              <div className="mt-6 space-y-4">
                {statusBreakdown.map((item) => (
                  <div key={item.label}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#141413]">{item.label}</span>
                      <span className="tabular-nums text-[#5C5A55]">
                        {item.count} ({orders.length ? item.pct : 0}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F2EFE9]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${orders.length ? item.pct : 0}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="overflow-hidden rounded-2xl border border-[#E7E4DD] bg-white">
            <div className="flex items-center justify-between border-b border-[#E7E4DD] px-6 py-4">
              <h2 className="text-sm font-semibold text-[#141413]">Recent Orders</h2>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="text-xs font-semibold text-[#B8863B] hover:underline"
              >
                View All &rarr;
              </button>
            </div>

            {loading ? (
              <TableSkeleton rows={4} columns={5} />
            ) : orders.length === 0 ? (
              <p className="px-6 py-10 text-center text-xs text-[#8C8982]">No orders placed yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E7E4DD] bg-[#FAFAF8] font-semibold uppercase tracking-wider text-[#8C8982]">
                    <tr>
                      <th className="px-6 py-3">Order ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E4DD]">
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order._id} className="hover:bg-[#FAFAF8]">
                        <td className="px-6 py-3.5 font-mono font-medium text-[#141413]">
                          #{order._id.slice(-8)}
                        </td>
                        <td className="px-4 py-3.5 text-[#141413]">
                          {order.user?.name || order.address?.fullName || 'Customer'}
                        </td>
                        <td className="px-4 py-3.5 text-[#5C5A55]">{formatDate(order.createdAt)}</td>
                        <td className="tabular-nums px-4 py-3.5 font-semibold text-[#141413]">
                          {formatCurrency(order.totalPrice)}
                        </td>
                        <td className="px-4 py-3.5">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1 font-semibold text-[#141413] hover:text-[#B8863B]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Inspect</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="overflow-hidden rounded-2xl border border-[#E7E4DD] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E4DD] px-6 py-4">
            <h2 className="text-sm font-semibold text-[#141413]">
              Catalog ({filteredProducts.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setProductModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2A2926]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Product</span>
            </button>
          </div>

          {loading ? (
            <TableSkeleton rows={5} columns={5} />
          ) : filteredProducts.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <PackageOpen className="mx-auto h-8 w-8 text-[#8C8982]" />
              <p className="mt-3 text-sm font-medium text-[#141413]">No products found</p>
              <p className="mt-1 text-xs text-[#5C5A55]">
                Add your first product to populate the ShopNest storefront.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E7E4DD] bg-[#FAFAF8] font-semibold uppercase tracking-wider text-[#8C8982]">
                  <tr>
                    <th className="px-6 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DD]">
                  {filteredProducts.map((product) => (
                    <tr key={product._id} className="hover:bg-[#FAFAF8]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-10 shrink-0 overflow-hidden rounded-md bg-[#F3F4F6]">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div>
                            <p className="font-semibold text-[#141413]">{product.name}</p>
                            <p className="line-clamp-1 max-w-xs text-[11px] text-[#8C8982]">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-[#F2EFE9] px-2.5 py-1 text-[11px] font-medium text-[#5C5A55]">
                          {product.category}
                        </span>
                      </td>
                      <td className="tabular-nums px-4 py-4 font-semibold text-[#141413]">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="tabular-nums px-4 py-4">
                        <span
                          className={`font-semibold ${
                            product.stock <= 0
                              ? 'text-[#C43C35]'
                              : product.stock <= 5
                                ? 'text-[#C27D1A]'
                                : 'text-[#1E7E5A]'
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(product);
                              setProductModalOpen(true);
                            }}
                            aria-label={`Edit ${product.name}`}
                            className="rounded-lg border border-[#E7E4DD] p-2 text-[#141413] hover:bg-[#F2EFE9]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === product._id}
                            onClick={() => handleDeleteProduct(product)}
                            aria-label={`Delete ${product.name}`}
                            className="rounded-lg border border-[#E7E4DD] p-2 text-[#C43C35] hover:bg-[#C43C35]/5 disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['All', ...ORDER_STATUSES].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setOrderStatusFilter(tab)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                  orderStatusFilter === tab
                    ? 'bg-[#141413] text-white'
                    : 'border border-[#E7E4DD] bg-white text-[#5C5A55] hover:bg-[#F2EFE9]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E7E4DD] bg-white">
            {loading ? (
              <TableSkeleton rows={5} columns={6} />
            ) : filteredOrders.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-[#8C8982]">No orders found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E7E4DD] bg-[#FAFAF8] font-semibold uppercase tracking-wider text-[#8C8982]">
                    <tr>
                      <th className="px-6 py-3.5">Order ID</th>
                      <th className="px-4 py-3.5">Customer</th>
                      <th className="px-4 py-3.5">Date</th>
                      <th className="px-4 py-3.5">Total</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-6 py-3.5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E4DD]">
                    {filteredOrders.map((order) => (
                      <tr key={order._id} className="hover:bg-[#FAFAF8]">
                        <td className="px-6 py-4 font-mono font-medium text-[#141413]">
                          #{order._id.slice(-8)}
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-[#141413]">
                            {order.user?.name || order.address?.fullName || 'Customer'}
                          </p>
                          <p className="text-[11px] text-[#8C8982]">{order.user?.email}</p>
                        </td>
                        <td className="px-4 py-4 text-[#5C5A55]">{formatDate(order.createdAt)}</td>
                        <td className="tabular-nums px-4 py-4 font-semibold text-[#141413]">
                          {formatCurrency(order.totalPrice)}
                        </td>
                        <td className="px-4 py-4">
                          <select
                            disabled={updatingOrderId === order._id}
                            value={normalizeOrderStatus(order.status)}
                            onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                            aria-label={`Order ${order._id} status`}
                            className="rounded-lg border border-[#E7E4DD] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141413] focus:border-[#141413] focus:outline-none disabled:opacity-50"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E7E4DD] px-3 py-1.5 font-semibold text-[#141413] hover:bg-[#F2EFE9]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="overflow-hidden rounded-2xl border border-[#E7E4DD] bg-white">
          <div className="border-b border-[#E7E4DD] px-6 py-4">
            <h2 className="text-sm font-semibold text-[#141413]">
              Registered Accounts ({filteredUsers.length})
            </h2>
          </div>

          {loading ? (
            <TableSkeleton rows={5} columns={4} />
          ) : filteredUsers.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-[#8C8982]">No users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E7E4DD] bg-[#FAFAF8] font-semibold uppercase tracking-wider text-[#8C8982]">
                  <tr>
                    <th className="px-6 py-3.5">Name</th>
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-6 py-3.5">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DD]">
                  {filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-[#FAFAF8]">
                      <td className="px-6 py-4 font-semibold text-[#141413]">{u.name}</td>
                      <td className="px-4 py-4 text-[#5C5A55]">{u.email}</td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                            u.role === 'admin'
                              ? 'bg-[#B8863B]/15 text-[#9F722F]'
                              : 'bg-[#F2EFE9] text-[#5C5A55]'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#5C5A55]">{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <ProductFormModal
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        productToEdit={editingProduct}
        categories={availableCategories}
        onSaved={handleProductSaved}
      />

      <OrderDetailsModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={handleOrderStatusChange}
        updatingStatus={updatingOrderId === selectedOrder?._id}
      />
    </AdminLayout>
  );
}
