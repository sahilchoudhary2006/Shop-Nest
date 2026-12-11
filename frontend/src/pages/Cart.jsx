import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Minus,
  PackageOpen,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import BackButton from '../components/BackButton';
import CheckoutStepper from '../components/CheckoutStepper';
import { Spinner } from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getProducts } from '../services/productService';
import { getAvailableCoupons } from '../services/couponService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';

export default function Cart() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    items,
    totalItems,
    subtotal,
    discountAmount,
    total,
    appliedCoupon,
    updateQuantity,
    removeFromCart,
    syncCartWithCatalog,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [checkingStock, setCheckingStock] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    getAvailableCoupons()
      .then((list) => setAvailableCoupons(list))
      .catch(() => {});
  }, [isAuthenticated, items.length]);

  const handleApplyCouponCode = async (codeToApply) => {
    const trimmed = String(codeToApply || couponInput).trim().toUpperCase();
    if (!trimmed) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    setCouponError('');
    setApplyingCoupon(true);
    try {
      await applyCoupon(trimmed);
      setCouponInput('');
    } catch (err) {
      setCouponError(getErrorMessage(err, 'Unable to apply coupon.'));
    } finally {
      setApplyingCoupon(false);
    }
  };

  useEffect(() => {
    if (!items.length) return;
    let active = true;
    setCheckingStock(true);
    getProducts()
      .then((catalog) => {
        if (active && Array.isArray(catalog)) {
          syncCartWithCatalog(catalog);
        }
      })
      .catch(() => {
        // Keep cached cart items if backend check fails transiently
      })
      .finally(() => {
        if (active) setCheckingStock(false);
      });
    return () => {
      active = false;
    };
  }, [syncCartWithCatalog]);

  const stockIssues = useMemo(() => {
    return items.filter((item) => Number(item.stock) <= 0 || item.quantity > Number(item.stock));
  }, [items]);

  const hasStockIssue = stockIssues.length > 0;

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-3">
          <BackButton label="Back to Shop" fallback="/shop" />
        </div>

        <div className="text-center">
          <h1 className="font-editorial text-3xl font-semibold text-[#141413] sm:text-4xl">Cart</h1>
          <div className="mt-6">
            <CheckoutStepper currentStep={1} />
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-dashed border-[#E7E4DD] bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F2EFE9] text-[#5C5A55]">
              <ShoppingBag className="h-6 w-6 stroke-[1.6]" />
            </div>
            <h2 className="font-editorial mt-4 text-2xl font-semibold text-[#141413]">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm text-[#5C5A55]">
              Explore our curated collection and add pieces you love to get started.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#141413] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#2A2926]"
            >
              <span>Browse Shop</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8">
              {hasStockIssue && (
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#C27D1A]/30 bg-[#C27D1A]/10 px-4 py-3 text-xs font-medium text-[#9F722F]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    One or more items in your cart are out of stock or exceed current availability. Please update or remove them before checkout.
                  </span>
                </div>
              )}

              {/* Desktop Table */}
              <div className="hidden overflow-hidden rounded-2xl border border-[#E7E4DD] bg-white md:block">
                <table className="w-full text-left">
                  <thead className="border-b border-[#E7E4DD] bg-[#FAFAF8] text-xs font-semibold uppercase tracking-wider text-[#8C8982]">
                    <tr>
                      <th className="px-6 py-4">Product</th>
                      <th className="px-4 py-4">Quantity</th>
                      <th className="px-4 py-4">Price</th>
                      <th className="px-6 py-4 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E4DD]">
                    {items.map((item) => {
                      const outOfStock = Number(item.stock) <= 0;
                      const exceedsStock = item.quantity > Number(item.stock);
                      return (
                        <tr key={item._id}>
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-4">
                              <Link
                                to={`/product/${item._id}`}
                                className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F3F4F6]"
                              >
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-[#8C8982]">
                                    <PackageOpen className="h-5 w-5" />
                                  </div>
                                )}
                              </Link>
                              <div>
                                <Link
                                  to={`/product/${item._id}`}
                                  className="text-sm font-semibold text-[#141413] hover:text-[#B8863B]"
                                >
                                  {item.name}
                                </Link>
                                {item.category && (
                                  <p className="mt-0.5 text-xs text-[#8C8982]">{item.category}</p>
                                )}
                                {outOfStock ? (
                                  <p className="mt-1 text-xs font-medium text-[#C43C35]">Out of stock</p>
                                ) : exceedsStock ? (
                                  <p className="mt-1 text-xs font-medium text-[#C27D1A]">
                                    Only {item.stock} available
                                  </p>
                                ) : null}
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(item._id)}
                                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#8C8982] hover:text-[#C43C35]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Remove</span>
                                </button>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-5">
                            <div className="inline-flex h-9 items-center rounded-lg border border-[#E7E4DD] bg-[#FAFAF8] px-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item._id, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center rounded text-[#141413] hover:bg-[#E7E4DD]/60"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="tabular-nums w-8 text-center text-xs font-semibold text-[#141413]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={outOfStock || item.quantity >= Number(item.stock)}
                                onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center rounded text-[#141413] hover:bg-[#E7E4DD]/60 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="tabular-nums px-4 py-5 text-sm text-[#5C5A55]">
                            {formatCurrency(item.price)}
                          </td>
                          <td className="tabular-nums px-6 py-5 text-right text-sm font-semibold text-[#141413]">
                            {formatCurrency(item.price * item.quantity)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="space-y-4 md:hidden">
                {items.map((item) => {
                  const outOfStock = Number(item.stock) <= 0;
                  return (
                    <div
                      key={item._id}
                      className="flex gap-4 rounded-2xl border border-[#E7E4DD] bg-white p-4"
                    >
                      <Link
                        to={`/product/${item._id}`}
                        className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F3F4F6]"
                      >
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#8C8982]">
                            <PackageOpen className="h-5 w-5" />
                          </div>
                        )}
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              to={`/product/${item._id}`}
                              className="text-sm font-semibold text-[#141413]"
                            >
                              {item.name}
                            </Link>
                            <p className="tabular-nums mt-0.5 text-xs text-[#5C5A55]">
                              {formatCurrency(item.price)} each
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item._id)}
                            aria-label="Remove item"
                            className="p-1 text-[#8C8982] hover:text-[#C43C35]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex h-8 items-center rounded-lg border border-[#E7E4DD] bg-[#FAFAF8] px-1">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item._id, item.quantity - 1)}
                              className="flex h-6 w-6 items-center justify-center rounded text-[#141413]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="tabular-nums w-7 text-center text-xs font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={outOfStock || item.quantity >= Number(item.stock)}
                              onClick={() => updateQuantity(item._id, item.quantity + 1)}
                              className="flex h-6 w-6 items-center justify-center rounded text-[#141413] disabled:opacity-40"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="tabular-nums text-sm font-semibold text-[#141413]">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cart Summary Card */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 rounded-2xl border border-[#E7E4DD] bg-white p-6">
                <h2 className="text-base font-semibold text-[#141413]">Cart Summary</h2>

                {/* Coupon Section */}
                <div className="mt-5 border-b border-[#E7E4DD] pb-5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                    <Tag className="h-3.5 w-3.5 text-[#B8863B]" />
                    <span>Have a coupon?</span>
                  </div>

                  {appliedCoupon ? (
                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#1E7E5A]/30 bg-[#1E7E5A]/10 px-3.5 py-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E7E5A]">
                          <Check className="h-3.5 w-3.5 shrink-0" />
                          <span>{appliedCoupon.code} applied</span>
                        </div>
                        <p className="truncate text-[11px] text-[#5C5A55]">
                          {appliedCoupon.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          removeCoupon();
                          setCouponError('');
                        }}
                        aria-label="Remove coupon"
                        className="rounded-lg p-1 text-[#5C5A55] hover:bg-white hover:text-[#C43C35]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleApplyCouponCode(couponInput);
                        }}
                        className="mt-2.5 flex gap-2"
                      >
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => {
                            setCouponInput(e.target.value.toUpperCase());
                            if (couponError) setCouponError('');
                          }}
                          placeholder="Coupon code"
                          className="h-10 min-w-0 flex-1 rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-3 text-xs font-medium uppercase tracking-wider text-[#141413] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={applyingCoupon}
                          className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-[#141413] bg-white px-4 text-xs font-semibold text-[#141413] hover:bg-[#141413] hover:text-white disabled:opacity-50"
                        >
                          {applyingCoupon ? <Spinner size="sm" /> : 'Apply'}
                        </button>
                      </form>

                      {couponError && (
                        <p className="mt-2 text-[11px] font-medium text-[#C43C35]">{couponError}</p>
                      )}

                      {availableCoupons.length > 0 && (
                        <div className="mt-3">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8C8982]">
                            Available Offers (1 use per account)
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {availableCoupons.map((c) => (
                              <button
                                key={c.code}
                                type="button"
                                disabled={applyingCoupon || c.alreadyUsed}
                                title={
                                  c.alreadyUsed
                                    ? `${c.code} has already been used by your account`
                                    : c.description
                                }
                                onClick={() => {
                                  setCouponInput(c.code);
                                  handleApplyCouponCode(c.code);
                                }}
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                                  c.alreadyUsed
                                    ? 'cursor-not-allowed border-[#E7E4DD] bg-[#F3F4F6] text-[#8C8982] line-through'
                                    : 'border-dashed border-[#B8863B]/60 bg-[#F2EFE9]/70 text-[#8C611D] hover:bg-[#B8863B] hover:text-white'
                                }`}
                              >
                                {c.code}
                                {c.alreadyUsed ? ' (Used)' : ''}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="mt-5 space-y-3 border-b border-[#E7E4DD] pb-5 text-sm">
                  <div className="flex items-center justify-between text-[#5C5A55]">
                    <span>Items ({totalItems})</span>
                    <span className="tabular-nums font-medium text-[#141413]">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-[#1E7E5A]">
                      <span>Coupon ({appliedCoupon?.code})</span>
                      <span className="tabular-nums font-semibold">
                        -{formatCurrency(discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[#5C5A55]">
                    <span>Standard Shipping</span>
                    <span className="font-medium text-[#1E7E5A]">Free</span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-base font-semibold text-[#141413]">Total</span>
                  <span className="tabular-nums text-xl font-semibold text-[#141413]">
                    {formatCurrency(total)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={hasStockIssue || checkingStock}
                  onClick={() => navigate('/checkout')}
                  className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#141413] px-6 text-sm font-semibold text-white hover:bg-[#2A2926] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>{checkingStock ? 'Verifying Stock...' : 'Proceed to Checkout'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <Link
                  to="/shop"
                  className="mt-3 block text-center text-xs font-medium text-[#5C5A55] hover:text-[#141413]"
                >
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
