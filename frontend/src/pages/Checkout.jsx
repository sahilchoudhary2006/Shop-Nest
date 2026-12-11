import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import BackButton from '../components/BackButton';
import CheckoutStepper from '../components/CheckoutStepper';
import { Spinner } from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getProducts } from '../services/productService';
import {
  createRazorpayOrder,
  loadRazorpayScript,
  verifyRazorpayPayment,
} from '../services/paymentService';
import { createOrder } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';

const CHECKOUT_DRAFT_KEY = 'shopnest_checkout_address';

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, discountAmount, total, appliedCoupon, syncCartWithCatalog, clearCart } =
    useCart();

  const [address, setAddress] = useState(() => {
    try {
      const saved = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage parse error
    }
    return {
      fullName: user?.name || '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
    };
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(address));
    } catch {
      // Ignore storage quota errors
    }
  }, [address]);

  const [paymentMethod] = useState('razorpay');
  const [processingState, setProcessingState] = useState('idle'); // idle | creating_payment | awaiting_gateway | verifying | creating_order
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (!items.length || confirmedOrder) return;
    getProducts()
      .then((catalog) => {
        if (Array.isArray(catalog)) syncCartWithCatalog(catalog);
      })
      .catch(() => {});
  }, [syncCartWithCatalog, confirmedOrder]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const validateAddress = () => {
    const required = [
      ['fullName', 'Full name'],
      ['street', 'Street address'],
      ['city', 'City'],
      ['state', 'State'],
      ['postalCode', 'Postal code'],
      ['country', 'Country'],
    ];
    for (const [key, label] of required) {
      if (!address[key]?.trim()) {
        return `${label} is required.`;
      }
    }
    return '';
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!items.length) {
      setError('Your cart is empty.');
      return;
    }

    const validationError = validateAddress();
    if (validationError) {
      setError(validationError);
      return;
    }

    const trimmedAddress = {
      fullName: address.fullName.trim(),
      street: address.street.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      postalCode: address.postalCode.trim(),
      country: address.country.trim(),
    };

    try {
      setProcessingState('creating_payment');

      // 1. Load Razorpay SDK
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay payment gateway. Please check your connection.');
      }

      // 2. Revalidate stock against live catalog & create Razorpay order server-side
      const catalog = await getProducts();
      const catalogMap = new Map(catalog.map((p) => [p._id, p]));
      for (const item of items) {
        const live = catalogMap.get(item._id);
        if (!live || live.stock < item.quantity) {
          syncCartWithCatalog(catalog);
          throw new Error(
            live
              ? `Insufficient stock for ${live.name}. Available: ${live.stock}.`
              : `${item.name} is no longer available.`
          );
        }
      }

      const orderItemsPayload = items.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      }));

      const couponCode = appliedCoupon?.code || null;
      const razorpayOrder = await createRazorpayOrder(orderItemsPayload, couponCode);
      const keyId = razorpayOrder.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!keyId) {
        throw new Error('Razorpay key is not configured on the server.');
      }

      setProcessingState('awaiting_gateway');

      // 3. Open Razorpay Checkout modal
      const options = {
        key: keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || 'INR',
        name: 'ShopNest',
        description: `Order for ${items.length} item${items.length === 1 ? '' : 's'}`,
        order_id: razorpayOrder.id,
        prefill: {
          name: trimmedAddress.fullName,
          email: user?.email || '',
        },
        theme: {
          color: '#141413',
        },
        modal: {
          ondismiss: () => {
            setProcessingState('idle');
            setError('Payment was cancelled. Your cart has been preserved.');
          },
        },
        handler: async (paymentResponse) => {
          try {
            // 4. Verify signature server-side
            setProcessingState('verifying');
            const verification = await verifyRazorpayPayment({
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            if (!verification?.verified || !verification?.verificationToken) {
              throw new Error('Payment verification failed.');
            }

            // 5. Create ShopNest order only after verified payment
            setProcessingState('creating_order');
            const created = await createOrder({
              products: orderItemsPayload,
              address: trimmedAddress,
              paymentId: verification.paymentId || paymentResponse.razorpay_payment_id,
              verificationToken: verification.verificationToken,
              couponCode,
            });

            // 6. Clear cart and display confirmation
            setConfirmedOrder(created.order);
            clearCart();
            try {
              sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
            } catch {
              // Ignore
            }
            setProcessingState('idle');
          } catch (verifyErr) {
            setProcessingState('idle');
            setError(
              getErrorMessage(
                verifyErr,
                'Payment verification or order creation failed. Please contact support if amount was debited.'
              )
            );
          }
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', (failureResponse) => {
        setProcessingState('idle');
        const reason =
          failureResponse?.error?.description || 'Payment failed. Please try another method.';
        setError(reason);
      });
      razorpayInstance.open();
    } catch (err) {
      setProcessingState('idle');
      setError(getErrorMessage(err));
    }
  };

  const isBusy = processingState !== 'idle';

  const processingLabelMap = {
    creating_payment: 'Preparing secure payment...',
    awaiting_gateway: 'Waiting for Razorpay Checkout...',
    verifying: 'Verifying payment signature...',
    creating_order: 'Finalizing your ShopNest order...',
  };

  // Step 3: Order Complete Confirmation View
  if (confirmedOrder) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="mb-3">
            <BackButton label="Back to Shop" fallback="/shop" preferFallback />
          </div>

          <div className="text-center">
            <h1 className="font-editorial text-3xl font-semibold text-[#141413] sm:text-4xl">
              Order Confirmed
            </h1>
            <div className="mt-6">
              <CheckoutStepper currentStep={3} />
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-[#E7E4DD] bg-white p-7 sm:p-10">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1E7E5A]/10 text-[#1E7E5A]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="font-editorial mt-4 text-2xl font-semibold text-[#141413]">
                Thank you for shopping with ShopNest
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#5C5A55]">
                Your payment has been verified and an email confirmation has been sent to{' '}
                <span className="font-medium text-[#141413]">{user?.email}</span>.
              </p>
            </div>

            <div className="mt-8 grid gap-4 rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] p-5 text-xs sm:grid-cols-3">
              <div>
                <p className="uppercase tracking-wider text-[#8C8982]">Order ID</p>
                <p className="mt-1 break-all font-mono font-semibold text-[#141413]">
                  {confirmedOrder._id}
                </p>
              </div>
              <div>
                <p className="uppercase tracking-wider text-[#8C8982]">Payment ID</p>
                <p className="mt-1 break-all font-mono font-semibold text-[#141413]">
                  {confirmedOrder.paymentId}
                </p>
              </div>
              <div>
                <p className="uppercase tracking-wider text-[#8C8982]">Total Paid</p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-[#141413]">
                  {formatCurrency(confirmedOrder.totalPrice)}
                </p>
              </div>
            </div>

            {confirmedOrder.address && (
              <div className="mt-4 rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] p-4 text-xs text-[#5C5A55]">
                <p className="font-semibold uppercase tracking-wider text-[#8C8982]">Shipping To</p>
                <p className="mt-1 font-medium text-[#141413]">{confirmedOrder.address.fullName}</p>
                <p className="mt-0.5">
                  {[
                    confirmedOrder.address.street,
                    confirmedOrder.address.city,
                    confirmedOrder.address.state,
                    confirmedOrder.address.postalCode,
                    confirmedOrder.address.country,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
            )}

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/orders"
                className="inline-flex items-center gap-2 rounded-full bg-[#141413] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#2A2926]"
              >
                <Package className="h-4 w-4" />
                <span>View My Orders</span>
              </Link>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full border border-[#E7E4DD] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#141413] hover:bg-[#F2EFE9]"
              >
                <span>Continue Shopping</span>
              </Link>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-3">
          <BackButton
            label="Back to Cart"
            fallback="/cart"
            avoidPreviousPaths={['/login', '/register']}
          />
        </div>

        <div className="text-center">
          <h1 className="font-editorial text-3xl font-semibold text-[#141413] sm:text-4xl">
            Checkout
          </h1>
          <div className="mt-6">
            <CheckoutStepper currentStep={2} />
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-[#E7E4DD] bg-white px-6 py-14 text-center">
            <h2 className="font-editorial text-2xl font-semibold text-[#141413]">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm text-[#5C5A55]">
              Add products to your cart before proceeding to checkout.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#141413] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#2A2926]"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Delivery Address & Payment Method */}
            <div className="space-y-6 lg:col-span-7">
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#C43C35]/30 bg-[#C43C35]/5 px-4 py-3.5 text-xs font-medium text-[#C43C35]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Delivery Address Card */}
              <div className="rounded-2xl border border-[#E7E4DD] bg-white p-6 sm:p-7">
                <div className="flex items-center gap-2.5 border-b border-[#E7E4DD] pb-4">
                  <MapPin className="h-4 w-4 text-[#B8863B]" />
                  <h2 className="text-base font-semibold text-[#141413]">Delivery Address</h2>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="fullName" className="block text-xs font-semibold text-[#141413]">
                      Full Name
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      value={address.fullName}
                      onChange={handleFieldChange}
                      placeholder="Recipient full name"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-4 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="street" className="block text-xs font-semibold text-[#141413]">
                      Street Address
                    </label>
                    <input
                      id="street"
                      name="street"
                      type="text"
                      required
                      value={address.street}
                      onChange={handleFieldChange}
                      placeholder="House / Flat no., Building, Street"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-4 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="city" className="block text-xs font-semibold text-[#141413]">
                      City
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      required
                      value={address.city}
                      onChange={handleFieldChange}
                      placeholder="Mumbai"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-4 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="state" className="block text-xs font-semibold text-[#141413]">
                      State
                    </label>
                    <input
                      id="state"
                      name="state"
                      type="text"
                      required
                      value={address.state}
                      onChange={handleFieldChange}
                      placeholder="Maharashtra"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-4 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="postalCode" className="block text-xs font-semibold text-[#141413]">
                      Postal Code
                    </label>
                    <input
                      id="postalCode"
                      name="postalCode"
                      type="text"
                      required
                      value={address.postalCode}
                      onChange={handleFieldChange}
                      placeholder="400001"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-4 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="country" className="block text-xs font-semibold text-[#141413]">
                      Country
                    </label>
                    <input
                      id="country"
                      name="country"
                      type="text"
                      required
                      value={address.country}
                      onChange={handleFieldChange}
                      placeholder="India"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#E7E4DD] bg-[#FAFAF8] px-4 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Selection Card */}
              <div className="rounded-2xl border border-[#E7E4DD] bg-white p-6 sm:p-7">
                <div className="flex items-center gap-2.5 border-b border-[#E7E4DD] pb-4">
                  <CreditCard className="h-4 w-4 text-[#B8863B]" />
                  <h2 className="text-base font-semibold text-[#141413]">Payment Method</h2>
                </div>

                <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border-2 border-[#141413] bg-[#FAFAF8] p-4">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'razorpay'}
                    readOnly
                    className="mt-1 h-4 w-4 accent-[#141413]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#141413]">
                        Razorpay Secure Checkout
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#1E7E5A]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#1E7E5A]">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#5C5A55]">
                      Pay securely via UPI, Credit/Debit Cards, Netbanking, or Wallets. Totals are calculated and verified on the server.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <aside className="lg:col-span-5">
              <div className="sticky top-24 rounded-2xl border border-[#E7E4DD] bg-white p-6 sm:p-7">
                <h2 className="text-base font-semibold text-[#141413]">Order Summary</h2>

                <div className="mt-5 max-h-72 space-y-4 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div key={item._id} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F3F4F6]">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <p className="line-clamp-1 text-sm font-medium text-[#141413]">{item.name}</p>
                          <p className="tabular-nums text-xs text-[#8C8982]">
                            Qty {item.quantity} &times; {formatCurrency(item.price)}
                          </p>
                        </div>
                      </div>
                      <span className="tabular-nums text-sm font-semibold text-[#141413]">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 space-y-2.5 border-y border-[#E7E4DD] py-4 text-sm">
                  <div className="flex justify-between text-[#5C5A55]">
                    <span>Subtotal</span>
                    <span className="tabular-nums font-medium text-[#141413]">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#1E7E5A]">
                      <span>Coupon ({appliedCoupon?.code})</span>
                      <span className="tabular-nums font-semibold">
                        -{formatCurrency(discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5C5A55]">
                    <span>Shipping</span>
                    <span className="font-medium text-[#1E7E5A]">Free</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-base font-semibold text-[#141413]">Total</span>
                  <span className="tabular-nums text-xl font-semibold text-[#141413]">
                    {formatCurrency(total)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#141413] px-6 text-sm font-semibold text-white hover:bg-[#2A2926] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isBusy ? (
                    <>
                      <Spinner size="sm" className="text-white" />
                      <span>{processingLabelMap[processingState] || 'Processing...'}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      <span>Pay {formatCurrency(total)} with Razorpay</span>
                    </>
                  )}
                </button>

                <Link
                  to="/cart"
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-xs font-medium text-[#5C5A55] hover:text-[#141413]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Return to Cart</span>
                </Link>
              </div>
            </aside>
          </form>
        )}
      </div>
    </MainLayout>
  );
}
