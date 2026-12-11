import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, RefreshCw, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import ProductGrid from '../components/ProductGrid';
import { getProducts } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const newArrivals = useMemo(() => {
    return [...products]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [products]);

  const featuredProducts = useMemo(() => {
    const rated = [...products].sort((a, b) => {
      const ratingDiff = (b.ratings || 0) - (a.ratings || 0);
      if (ratingDiff !== 0) return ratingDiff;
      return (b.numOfReviews || 0) - (a.numOfReviews || 0);
    });
    return rated.slice(0, 4);
  }, [products]);

  const categories = useMemo(() => {
    const counts = new Map();
    for (const p of products) {
      if (!p.category) continue;
      const key = p.category.trim();
      if (!counts.has(key)) {
        counts.set(key, { name: key, count: 1, imageUrl: p.imageUrl });
      } else {
        counts.get(key).count += 1;
      }
    }
    return Array.from(counts.values());
  }, [products]);

  const emptyCatalogAction = isAdmin ? (
    <Link
      to="/admin"
      className="inline-flex items-center gap-2 rounded-full bg-[#141413] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2926]"
    >
      <span>Add First Product in Admin</span>
      <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  ) : (
    <Link
      to="/shop"
      className="inline-flex items-center gap-2 rounded-full border border-[#E7E4DD] bg-white px-5 py-2.5 text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9]"
    >
      <span>Visit Shop Catalog</span>
      <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  );

  return (
    <MainLayout>
      {/* Editorial Split Hero */}
      <section className="border-b border-[#E7E4DD] bg-[#FAFAF8]">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-12">
          {/* Left Editorial Rail */}
          <div className="flex flex-col justify-between border-b border-[#E7E4DD] bg-[#F2EFE9] p-6 sm:p-8 lg:col-span-3 lg:border-b-0 lg:border-r">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8C8982]">
                ShopNest Edit
              </p>
              <h2 className="font-editorial mt-3 text-xl font-medium text-[#141413]">
                Refined Essentials
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5C5A55]">
                Minimal pieces crafted with precision, tactile textures, and enduring everyday utility.
              </p>

              <div className="mt-6 overflow-hidden rounded-xl border border-[#E7E4DD] bg-white p-2">
                <img
                  src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=600&q=80"
                  alt="Curated ShopNest essentials"
                  className="aspect-[4/5] w-full rounded-lg object-cover"
                />
              </div>
            </div>

            <div className="mt-8 border-t border-[#E7E4DD] pt-6">
              <p className="font-editorial text-lg text-[#141413]">Timeless Wear</p>
              <p className="mt-2 text-xs italic leading-relaxed text-[#5C5A55]">
                &ldquo;Thoughtful design makes daily rituals feel effortless and considered.&rdquo;
              </p>
            </div>
          </div>

          {/* Right Main Editorial Hero */}
          <div className="p-6 sm:p-10 lg:col-span-9 lg:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="overflow-hidden rounded-2xl bg-[#EAE6DF] lg:col-span-6">
                <img
                  src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85"
                  alt="ShopNest Signature Collection"
                  className="aspect-[4/5] w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>

              <div className="lg:col-span-6 lg:pl-4">
                <div className="h-px w-16 bg-[#D5D1C8]" />
                <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#F2EFE9] px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-[#5C5A55]">
                  <Sparkles className="h-3 w-3 text-[#B8863B]" />
                  New Season Collection
                </span>

                <h1 className="font-editorial mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-[#141413] sm:text-5xl xl:text-[3.5rem]">
                  Designed to be lived in with presence
                </h1>

                <p className="mt-5 max-w-md text-sm leading-relaxed text-[#5C5A55] sm:text-base">
                  Every piece in our catalog is selected with intention—balancing tactile comfort, clean silhouettes, and dependable quality.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 rounded-full bg-[#B8863B] px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-[#9F722F]"
                  >
                    <span>Explore Collection</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('new-arrivals')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E7E4DD] bg-white px-6 py-3 text-sm font-medium text-[#141413] hover:bg-[#F2EFE9]"
                  >
                    <span>New Arrivals</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Numbered Editorial Pillars */}
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              <div className="grid grid-cols-12 overflow-hidden rounded-xl border border-[#E7E4DD] bg-[#F2EFE9]">
                <div className="col-span-5">
                  <img
                    src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=500&q=80"
                    alt="Curated fabrics and materials"
                    className="h-full min-h-[140px] w-full object-cover"
                  />
                </div>
                <div className="col-span-7 flex flex-col justify-center p-5">
                  <span className="text-xs font-semibold text-[#B8863B]">01</span>
                  <h3 className="mt-1 text-sm font-semibold text-[#141413]">Material First</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C5A55]">
                    Sourced for feel, built for longevity and daily wear.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-12 overflow-hidden rounded-xl border border-[#E7E4DD] bg-[#F2EFE9]">
                <div className="col-span-5">
                  <img
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=500&q=80"
                    alt="Clean store curation"
                    className="h-full min-h-[140px] w-full object-cover"
                  />
                </div>
                <div className="col-span-7 flex flex-col justify-center p-5">
                  <span className="text-xs font-semibold text-[#B8863B]">02</span>
                  <h3 className="mt-1 text-sm font-semibold text-[#141413]">Crafted with Purpose</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C5A55]">
                    Tailored essentials that integrate effortlessly into your space.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* API Error Banner */}
      {error && (
        <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C43C35]/30 bg-[#C43C35]/5 px-5 py-4 text-sm text-[#C43C35]">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchCatalog}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C43C35]/30 bg-white px-4 py-1.5 text-xs font-semibold text-[#C43C35] hover:bg-[#C43C35]/10"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Categories */}
      {!loading && categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8C8982]">
                Browse
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#141413] sm:text-3xl">
                Shop by Category
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#141413] hover:text-[#B8863B]"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative overflow-hidden rounded-xl border border-[#E7E4DD] bg-white p-3 transition-shadow hover:shadow-md"
              >
                <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#F3F4F6]">
                  {cat.imageUrl ? (
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : null}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#141413] group-hover:text-[#B8863B]">
                    {cat.name}
                  </span>
                  <span className="tabular-nums text-xs text-[#8C8982]">
                    {cat.count} item{cat.count === 1 ? '' : 's'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section
        id="new-arrivals"
        className="mx-auto max-w-7xl scroll-mt-32 px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8C8982]">
              Just Landed
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#141413] sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/shop?sort=newest"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#141413] hover:text-[#B8863B]"
          >
            <span>Shop New In</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ProductGrid
          products={newArrivals}
          loading={loading}
          skeletonCount={4}
          emptyTitle="Your catalog is currently empty"
          emptyDescription="No products have been published yet. Once products are added to ShopNest, new arrivals will appear here automatically."
          emptyAction={emptyCatalogAction}
        />
      </section>

      {/* Mid-Page Editorial Promo Banner */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-2xl bg-[#141413] text-[#FAFAF8] lg:grid-cols-12">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8863B]">
              The ShopNest Standard
            </span>
            <h2 className="font-editorial mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
              Curated pieces, verified payments, seamless delivery.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#A3A098]">
              Every order is processed securely through Razorpay with real-time stock confirmation and instant email receipts.
            </p>
            <div className="mt-7 flex flex-wrap gap-6 text-xs text-[#D5D1C8]">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#B8863B]" />
                <span>Fast Dispatch</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#B8863B]" />
                <span>Verified Razorpay Checkout</span>
              </div>
            </div>
            <div className="mt-8">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#FAFAF8] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#141413] hover:bg-[#F2EFE9]"
              >
                <span>Browse All Products</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="hidden lg:col-span-5 lg:block">
            <img
              src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80"
              alt="ShopNest editorial showcase"
              className="h-full max-h-[420px] w-full object-cover opacity-90"
            />
          </div>
        </div>
      </section>

      {/* Featured / Top Rated Edit */}
      {(loading || featuredProducts.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8C8982]">
                Curated Selection
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#141413] sm:text-3xl">
                Featured Products
              </h2>
            </div>
            <Link
              to="/shop?sort=rating"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#141413] hover:text-[#B8863B]"
            >
              <span>Explore Featured</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ProductGrid
            products={featuredProducts}
            loading={loading}
            skeletonCount={4}
            emptyTitle="No featured products yet"
            emptyDescription="Products will appear here once added to the catalog."
          />
        </section>
      )}
    </MainLayout>
  );
}
