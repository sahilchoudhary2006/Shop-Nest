import { CreditCard, MapPin, PackageOpen, X } from 'lucide-react';
import BackButton from '../BackButton';
import OrderStatusBadge from '../OrderStatusBadge';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

const ORDER_STATUSES = ['Pending', 'Shipped', 'Delivered'];

const normalizeOrderStatus = (status) => {
  const match = ORDER_STATUSES.find(
    (s) => s.toLowerCase() === String(status || 'Pending').trim().toLowerCase()
  );
  return match || 'Pending';
};

export default function OrderDetailsModal({ order, onClose, onStatusChange, updatingStatus }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#141413]/50 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E7E4DD] bg-white p-6 shadow-xl sm:p-7">
        <div className="mb-2">
          <BackButton label="Back to Orders" onClick={onClose} />
        </div>
        <div className="flex items-start justify-between gap-4 border-b border-[#E7E4DD] pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8C8982]">
              Order Details
            </p>
            <h2 className="mt-1 font-mono text-sm font-semibold text-[#141413] sm:text-base">
              {order._id}
            </h2>
            <p className="mt-0.5 text-xs text-[#5C5A55]">
              Placed {formatDateTime(order.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="rounded-lg p-1.5 text-[#5C5A55] hover:bg-[#F2EFE9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-[#5C5A55]">Current Status:</span>
            <OrderStatusBadge status={order.status} />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="modal-status-select" className="text-xs font-medium text-[#5C5A55]">
              Update:
            </label>
            <select
              id="modal-status-select"
              disabled={updatingStatus}
              value={normalizeOrderStatus(order.status)}
              onChange={(e) => onStatusChange(order._id, e.target.value)}
              className="rounded-lg border border-[#E7E4DD] bg-white px-3 py-1.5 text-xs font-semibold text-[#141413] focus:border-[#141413] focus:outline-none disabled:opacity-50"
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Customer & Shipping Info */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E7E4DD] p-4 text-xs">
            <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#8C8982]">
              <MapPin className="h-3.5 w-3.5 text-[#B8863B]" />
              <span>Customer &amp; Delivery</span>
            </p>
            <p className="mt-2 font-semibold text-[#141413]">
              {order.address?.fullName || order.user?.name || 'Customer'}
            </p>
            {order.user?.email && <p className="text-[#5C5A55]">{order.user.email}</p>}
            <p className="mt-1.5 text-[#5C5A55]">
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

          <div className="rounded-xl border border-[#E7E4DD] p-4 text-xs">
            <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#8C8982]">
              <CreditCard className="h-3.5 w-3.5 text-[#B8863B]" />
              <span>Payment Summary</span>
            </p>
            <p className="mt-2 text-[#5C5A55]">Payment ID:</p>
            <p className="break-all font-mono font-semibold text-[#141413]">{order.paymentId}</p>
            <p className="mt-2 text-[#5C5A55]">Total Amount:</p>
            <p className="tabular-nums text-base font-semibold text-[#141413]">
              {formatCurrency(order.totalPrice)}
            </p>
          </div>
        </div>

        {/* Items */}
        <div className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C8982]">
            Order Items ({order.products?.length || 0})
          </h3>
          <div className="mt-2.5 divide-y divide-[#E7E4DD] rounded-xl border border-[#E7E4DD]">
            {(order.products || []).map((entry, idx) => {
              const prod = entry.product;
              return (
                <div key={entry._id || idx} className="flex items-center justify-between gap-3 p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-10 shrink-0 overflow-hidden rounded-md bg-[#F3F4F6]">
                      {prod?.imageUrl ? (
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#8C8982]">
                          <PackageOpen className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#141413]">
                        {prod?.name || 'Product unavailable'}
                      </p>
                      <p className="tabular-nums text-xs text-[#5C5A55]">
                        Qty: {entry.quantity}
                        {prod?.price !== undefined ? ` × ${formatCurrency(prod.price)}` : ''}
                      </p>
                    </div>
                  </div>
                  {prod?.price !== undefined && (
                    <span className="tabular-nums text-sm font-semibold text-[#141413]">
                      {formatCurrency(prod.price * entry.quantity)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
