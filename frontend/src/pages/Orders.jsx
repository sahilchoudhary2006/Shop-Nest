import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CreditCard,
  MapPin,
  Package,
  PackageOpen,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import BackButton from '../components/BackButton';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { getMyOrders } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDateTime } from '../utils/formatDate';

const STATUS_TABS = ['All', 'Pending', 'Shipped', 'Delivered'];

function OrdersSkeleton() {
  return (
    <div className="space-y-5">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div key={idx} className="rounded-2xl border border-[#E7E4DD] bg-white p-6">
          <div className="flex flex-wrap justify-between gap-4 border-b border-[#E7E4DD] pb-4">
            <div className="skeleton-shimmer h-5 w-48 rounded" />
            <div className="skeleton-shimmer h-6 w-24 rounded-full" />
          </div>
          <div className="mt-4 space-y-3">
            <div className="skeleton-shimmer h-16 w-full rounded-xl" />
            <div className="skeleton-shimmer h-4 w-64 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyOrders();
      setOrders(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your orders.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter(
      (order) => String(order.status || '').trim().toLowerCase() === statusFilter.toLowerCase()
    );
  }, [orders, statusFilter]);

  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-4">
          <BackButton label="Back to Shop" fallback="/shop" />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E7E4DD] pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C8982]">
              Account
            </p>
            <h1 className="font-editorial mt-1.5 text-3xl font-semibold text-[#141413] sm:text-4xl">
              My Orders
            </h1>
          </div>

          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E4DD] bg-white px-4 py-2 text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Status Filter Tabs */}
        {!loading && orders.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#141413] text-[#FAFAF8]'
                      : 'border border-[#E7E4DD] bg-white text-[#5C5A55] hover:bg-[#F2EFE9]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        )}

        {error && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C43C35]/30 bg-[#C43C35]/5 px-5 py-4 text-sm text-[#C43C35]">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchOrders}
              className="rounded-full border border-[#C43C35]/30 bg-white px-4 py-1.5 text-xs font-semibold text-[#C43C35]"
            >
              Retry
            </button>
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <OrdersSkeleton />
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E7E4DD] bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F2EFE9] text-[#5C5A55]">
                <Package className="h-6 w-6 stroke-[1.6]" />
              </div>
              <h2 className="font-editorial mt-4 text-2xl font-semibold text-[#141413]">
                No orders yet
              </h2>
              <p className="mt-2 text-sm text-[#5C5A55]">
                Once you complete a checkout, your orders and payment receipts will appear here.
              </p>
              <Link
                to="/shop"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#141413] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#2A2926]"
              >
                <span>Start Shopping</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-[#E7E4DD] bg-white px-6 py-12 text-center">
              <p className="text-sm font-medium text-[#5C5A55]">
                No orders found with status &ldquo;{statusFilter}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setStatusFilter('All')}
                className="mt-4 rounded-full bg-[#141413] px-5 py-2 text-xs font-semibold text-white"
              >
                Show All Orders
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredOrders.map((order) => (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-[#E7E4DD] bg-white"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E4DD] bg-[#FAFAF8] px-6 py-4">
                    <div className="flex flex-wrap gap-x-8 gap-y-2 text-xs">
                      <div>
                        <span className="block uppercase tracking-wider text-[#8C8982]">Order ID</span>
                        <span className="font-mono font-semibold text-[#141413]">{order._id}</span>
                      </div>
                      <div>
                        <span className="block uppercase tracking-wider text-[#8C8982]">Placed On</span>
                        <span className="font-medium text-[#141413]">
                          {formatDateTime(order.createdAt)}
                        </span>
                      </div>
                      <div>
                        <span className="block uppercase tracking-wider text-[#8C8982]">Total</span>
                        <span className="tabular-nums font-semibold text-[#141413]">
                          {formatCurrency(order.totalPrice)}
                        </span>
                        {order.discountAmount > 0 && order.couponCode && (
                          <span className="ml-2 rounded-full bg-[#1E7E5A]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1E7E5A]">
                            {order.couponCode} (-{formatCurrency(order.discountAmount)})
                          </span>
                        )}
                      </div>
                    </div>

                    <OrderStatusBadge status={order.status} />
                  </div>

                  {/* Line Items */}
                  <div className="divide-y divide-[#E7E4DD] px-6">
                    {(order.products || []).map((entry, idx) => {
                      const prod = entry.product;
                      const unitPrice = prod?.price ?? null;
                      return (
                        <div key={entry._id || idx} className="flex items-center justify-between gap-4 py-4">
                          <div className="flex items-center gap-4">
                            <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F3F4F6]">
                              {prod?.imageUrl ? (
                                <img
                                  src={prod.imageUrl}
                                  alt={prod.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[#8C8982]">
                                  <PackageOpen className="h-5 w-5" />
                                </div>
                              )}
                            </div>
                            <div>
                              {prod?._id ? (
                                <Link
                                  to={`/product/${prod._id}`}
                                  className="text-sm font-semibold text-[#141413] hover:text-[#B8863B]"
                                >
                                  {prod.name}
                                </Link>
                              ) : (
                                <span className="text-sm font-medium text-[#8C8982]">
                                  Product no longer listed
                                </span>
                              )}
                              <p className="tabular-nums mt-0.5 text-xs text-[#5C5A55]">
                                Quantity: {entry.quantity}
                                {unitPrice !== null ? ` • ${formatCurrency(unitPrice)} each` : ''}
                              </p>
                            </div>
                          </div>

                          {unitPrice !== null && (
                            <span className="tabular-nums text-sm font-semibold text-[#141413]">
                              {formatCurrency(unitPrice * entry.quantity)}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Address & Payment Footer */}
                  <div className="grid gap-4 border-t border-[#E7E4DD] bg-[#FAFAF8]/60 px-6 py-4 text-xs sm:grid-cols-2">
                    <div className="flex items-start gap-2.5 text-[#5C5A55]">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8C8982]" />
                      <div>
                        <p className="font-semibold text-[#141413]">
                          {order.address?.fullName || 'Delivery Address'}
                        </p>
                        <p className="mt-0.5">
                          {[
                            order.address?.street,
                            order.address?.city,
                            order.address?.state,
                            order.address?.postalCode,
                            order.address?.country,
                          ]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 text-[#5C5A55] sm:justify-end">
                      <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[#8C8982]" />
                      <div>
                        <p className="flex items-center gap-1.5 font-semibold text-[#141413]">
                          <span>Razorpay Verified</span>
                          <ShieldCheck className="h-3.5 w-3.5 text-[#1E7E5A]" />
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#8C8982]">
                          {order.paymentId}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
