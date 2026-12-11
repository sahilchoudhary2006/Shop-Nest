import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Minus,
  PackageOpen,
  Plus,
  ShoppingBag,
  Star,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import BackButton from '../components/BackButton';
import ProductGrid from '../components/ProductGrid';
import { getProductById, getProducts } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/formatCurrency';

const ACCORDION_ITEMS = [
  {
    id: 'details',
    title: 'Product Details',
    getBody: (product) =>
      `${product.description} Categorized under ${product.category || 'General'}. Currently ${
        product.stock > 0 ? `${product.stock} unit(s) available in stock.` : 'out of stock.'
      }`,
  },
  {
    id: 'shipping',
    title: 'Shipping & Delivery',
    getBody: () =>
      'Orders are dispatched within 1–2 business days with order confirmation sent directly to your registered email address.',
  },
  {
    id: 'returns',
    title: 'Payments & Support',
    getBody: () =>
      'All transactions are secured and verified server-side via Razorpay. Contact support@shopnest.store for order assistance.',
  },
];

function ProductDetailsSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="skeleton-shimmer aspect-[4/5] rounded-2xl lg:col-span-6" />
      <div className="space-y-5 lg:col-span-6 lg:py-4">
        <div className="skeleton-shimmer h-4 w-28 rounded" />
        <div className="skeleton-shimmer h-10 w-3/4 rounded" />
        <div className="skeleton-shimmer h-5 w-36 rounded" />
        <div className="skeleton-shimmer h-20 w-full rounded" />
        <div className="skeleton-shimmer h-8 w-32 rounded" />
        <div className="skeleton-shimmer h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [cartNotice, setCartNotice] = useState('');
  const [openAccordion, setOpenAccordion] = useState('details');
  const [imgError, setImgError] = useState(false);

  const loadProductData = useCallback(async () => {
    setLoading(true);
    setError('');
    setQuantity(1);
    setImgError(false);
    setCartNotice('');
    try {
      const [item, catalog] = await Promise.all([getProductById(id), getProducts().catch(() => [])]);
      setProduct(item);
      setAllProducts(catalog);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load product details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProductData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [loadProductData]);

  const relatedProducts = useMemo(() => {
    if (!product || !allProducts.length) return [];
    const sameCategory = allProducts.filter(
      (p) =>
        p._id !== product._id &&
        (p.category || '').trim().toLowerCase() === (product.category || '').trim().toLowerCase()
    );
    if (sameCategory.length > 0) return sameCategory.slice(0, 4);
    return allProducts.filter((p) => p._id !== product._id).slice(0, 4);
  }, [product, allProducts]);

  const maxStock = Math.max(0, Number(product?.stock || 0));
  const isOutOfStock = maxStock <= 0;

  const handleAddToCart = () => {
    if (!product || isOutOfStock) return;
    const result = addToCart(product, quantity);
    if (result.added) {
      setCartNotice('');
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1800);
    } else if (result.reason) {
      setCartNotice(result.reason);
    }
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-4">
          <BackButton label="Back to Shop" fallback="/shop" />
        </div>

        {/* Breadcrumb */}
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#8C8982]">
          <Link to="/" className="hover:text-[#141413]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/shop" className="hover:text-[#141413]">
            Shop
          </Link>
          {product?.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="hover:text-[#141413]"
              >
                {product.category}
              </Link>
            </>
          )}
          {product?.name && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="truncate font-medium text-[#141413]">{product.name}</span>
            </>
          )}
        </nav>

        {loading ? (
          <ProductDetailsSkeleton />
        ) : error || !product ? (
          <div className="rounded-2xl border border-[#E7E4DD] bg-white px-6 py-16 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-[#C43C35]" />
            <h1 className="font-editorial mt-4 text-2xl font-semibold text-[#141413]">
              Product Unavailable
            </h1>
            <p className="mt-2 text-sm text-[#5C5A55]">
              {error || 'The product you are looking for could not be found.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#141413] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2926]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Shop
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              {/* Studio Product Image */}
              <div className="overflow-hidden rounded-2xl border border-[#E7E4DD] bg-[#F3F4F6] lg:col-span-6">
                {product.imageUrl && !imgError ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    onError={() => setImgError(true)}
                    className="aspect-[4/5] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 text-[#8C8982]">
                    <PackageOpen className="h-12 w-12 stroke-[1.4]" />
                    <span className="text-sm">Image unavailable</span>
                  </div>
                )}
              </div>

              {/* Product Details Column */}
              <div className="lg:col-span-6 lg:pl-4">
                {product.category && (
                  <Link
                    to={`/shop?category=${encodeURIComponent(product.category)}`}
                    className="inline-block rounded-full bg-[#F2EFE9] px-3 py-1 text-xs font-medium text-[#5C5A55] hover:text-[#141413]"
                  >
                    {product.category}
                  </Link>
                )}

                <h1 className="font-editorial mt-3 text-3xl font-semibold tracking-tight text-[#141413] sm:text-4xl">
                  {product.name}
                </h1>

                {/* Rating */}
                <div className="mt-3 flex items-center gap-2.5">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.round(Number(product.ratings || 0))
                            ? 'fill-[#141413] text-[#141413]'
                            : 'text-[#D5D1C8]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="tabular-nums text-xs font-medium text-[#5C5A55]">
                    {Number(product.ratings || 0).toFixed(1)} ({product.numOfReviews || 0} review
                    {Number(product.numOfReviews) === 1 ? '' : 's'})
                  </span>
                </div>

                {/* Description */}
                <p className="mt-5 text-sm leading-relaxed text-[#5C5A55] sm:text-base">
                  {product.description}
                </p>

                {/* Price & Stock */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-[#E7E4DD] py-5">
                  <span className="tabular-nums text-2xl font-semibold text-[#141413] sm:text-3xl">
                    {formatCurrency(product.price)}
                  </span>

                  {isOutOfStock ? (
                    <span className="rounded-full bg-[#C43C35]/10 px-3.5 py-1 text-xs font-semibold text-[#C43C35]">
                      Out of Stock
                    </span>
                  ) : maxStock <= 5 ? (
                    <span className="rounded-full bg-[#B8863B]/15 px-3.5 py-1 text-xs font-semibold text-[#9F722F]">
                      Low Stock • Only {maxStock} left
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#1E7E5A]/10 px-3.5 py-1 text-xs font-semibold text-[#1E7E5A]">
                      In Stock ({maxStock} available)
                    </span>
                  )}
                </div>

                {/* Quantity & Add to Cart */}
                <div className="mt-6">
                  {cartNotice && (
                    <p className="mb-3 rounded-lg bg-[#B8863B]/10 px-3 py-2 text-xs font-medium text-[#9F722F]">
                      {cartNotice}
                    </p>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="inline-flex h-12 items-center justify-between rounded-xl border border-[#E7E4DD] bg-white px-2 sm:w-36">
                      <button
                        type="button"
                        disabled={isOutOfStock || quantity <= 1}
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#141413] hover:bg-[#F2EFE9] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="tabular-nums text-sm font-semibold text-[#141413]">
                        {isOutOfStock ? 0 : quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isOutOfStock || quantity >= maxStock}
                        onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                        aria-label="Increase quantity"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#141413] hover:bg-[#F2EFE9] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={handleAddToCart}
                      className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold transition-colors ${
                        isOutOfStock
                          ? 'cursor-not-allowed bg-[#F3F4F6] text-[#8C8982]'
                          : addedFeedback
                            ? 'bg-[#1E7E5A] text-white'
                            : 'bg-[#141413] text-white hover:bg-[#2A2926]'
                      }`}
                    >
                      {isOutOfStock ? (
                        <span>Currently Unavailable</span>
                      ) : addedFeedback ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Added to Cart</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-4 w-4" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                  </div>

                  {addedFeedback && (
                    <div className="mt-3 text-right">
                      <Link
                        to="/cart"
                        className="text-xs font-semibold text-[#B8863B] hover:underline"
                      >
                        Proceed to Cart &rarr;
                      </Link>
                    </div>
                  )}
                </div>

                {/* Expandable Accordions */}
                <div className="mt-8 divide-y divide-[#E7E4DD] border-y border-[#E7E4DD]">
                  {ACCORDION_ITEMS.map((item) => {
                    const isOpen = openAccordion === item.id;
                    return (
                      <div key={item.id} className="py-4">
                        <button
                          type="button"
                          onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                          className="flex w-full items-center justify-between text-left text-sm font-medium text-[#141413]"
                        >
                          <span>{item.title}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-[#8C8982] transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="mt-2.5 text-xs leading-relaxed text-[#5C5A55]">
                            {item.getBody(product)}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
              <section className="mt-20 border-t border-[#E7E4DD] pt-12">
                <div className="mb-8 flex items-end justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#8C8982]">
                      Discover More
                    </p>
                    <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#141413]">
                      Related Products
                    </h2>
                  </div>
                  <Link
                    to="/shop"
                    className="text-xs font-semibold uppercase tracking-wider text-[#141413] hover:text-[#B8863B]"
                  >
                    View All &rarr;
                  </Link>
                </div>
                <ProductGrid products={relatedProducts} />
              </section>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}
