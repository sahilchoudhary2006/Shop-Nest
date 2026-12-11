import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  ChevronDown,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import BackButton from '../components/BackButton';
import ProductGrid from '../components/ProductGrid';
import useDebounce from '../hooks/useDebounce';
import { getProducts } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { getSearchSuggestions, searchProducts } from '../utils/productSearch';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get('category') || 'All');
  const [sortBy, setSortBy] = useState(() => searchParams.get('sort') || 'newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef(null);
  const [openSections, setOpenSections] = useState({
    category: true,
    price: true,
    rating: true,
  });

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const debouncedSearch = useDebounce(searchTerm, 220);

  // Sync URL query params if user navigates via Navbar search or Home category links
  useEffect(() => {
    const urlQ = searchParams.get('q') || '';
    const urlCat = searchParams.get('category') || 'All';
    const urlSort = searchParams.get('sort') || 'newest';
    setSearchTerm((prev) => (prev.trim() === urlQ.trim() ? prev : urlQ));
    setSelectedCategory(urlCat);
    setSortBy(urlSort);
  }, [searchParams]);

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

  const { categories, categoryCounts } = useMemo(() => {
    const counts = new Map();
    products.forEach((p) => {
      const cat = p.category?.trim();
      if (cat) {
        counts.set(cat, (counts.get(cat) || 0) + 1);
      }
    });
    return {
      categories: ['All', ...Array.from(counts.keys())],
      categoryCounts: counts,
    };
  }, [products]);

  const catalogPriceBounds = useMemo(() => {
    if (!products.length) return { min: 0, max: 0 };
    const prices = products.map((p) => Number(p.price) || 0);
    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    };
  }, [products]);

  const updateUrlParam = (key, value, defaultValue) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === defaultValue) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    updateUrlParam('category', category, 'All');
  };

  const handleSortChange = (nextSort) => {
    setSortBy(nextSort);
    updateUrlParam('sort', nextSort, 'newest');
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSortBy('newest');
    setMinPrice('');
    setMaxPrice('');
    setMinRating(0);
    setInStockOnly(false);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = Boolean(
    searchTerm.trim() ||
      selectedCategory !== 'All' ||
      minPrice !== '' ||
      maxPrice !== '' ||
      minRating > 0 ||
      inStockOnly
  );

  const filteredProducts = useMemo(() => {
    const query = debouncedSearch.trim();
    const minP = minPrice !== '' ? Number(minPrice) : null;
    const maxP = maxPrice !== '' ? Number(maxPrice) : null;

    const baseCandidates = query
      ? searchProducts(products, query).map((entry) => entry.product)
      : products;

    const filtered = baseCandidates.filter((item) => {
      if (selectedCategory !== 'All') {
        if ((item.category || '').trim().toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      const price = Number(item.price || 0);
      if (minP !== null && Number.isFinite(minP) && price < minP) return false;
      if (maxP !== null && Number.isFinite(maxP) && price > maxP) return false;

      if (minRating > 0 && Number(item.ratings || 0) < minRating) return false;
      if (inStockOnly && Number(item.stock || 0) <= 0) return false;

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => Number(b.ratings || 0) - Number(a.ratings || 0));
    } else if (sortBy === 'newest' && !query) {
      sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else if (sortBy === 'newest-explicit') {
      sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }
    // Otherwise keep smart search relevance order when a query is active

    return sorted;
  }, [products, selectedCategory, debouncedSearch, minPrice, maxPrice, minRating, inStockOnly, sortBy]);

  const shopSuggestions = useMemo(
    () => getSearchSuggestions(products, debouncedSearch, 5),
    [products, debouncedSearch]
  );

  const showShopSuggestions = searchFocused && debouncedSearch.trim().length > 0;

  const sliderCeiling = catalogPriceBounds.max > 0 ? catalogPriceBounds.max : 10000;
  const activeSliderMax =
    maxPrice !== '' && Number.isFinite(Number(maxPrice)) ? Number(maxPrice) : sliderCeiling;

  const filterSidebarContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-[#E7E4DD] pb-3.5">
        <h2 className="text-sm font-semibold tracking-tight text-[#141413]">Filters</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-xs font-medium text-[#C43C35] hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      {/* Category */}
      <div className="border-b border-[#E7E4DD] pb-5">
        <button
          type="button"
          onClick={() => toggleSection('category')}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55]">
            Category
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#8C8982] transition-transform ${
              openSections.category ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSections.category && (
          <div className="mt-3 space-y-1">
            {categories.map((category) => {
              const active = selectedCategory.toLowerCase() === category.toLowerCase();
              const count =
                category === 'All' ? products.length : categoryCounts.get(category) || 0;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                    active
                      ? 'bg-[#F2EFE9] font-semibold text-[#141413]'
                      : 'text-[#5C5A55] hover:bg-[#FAFAF8] hover:text-[#141413]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                        active ? 'border-[#141413] bg-[#141413]' : 'border-[#D5D1C8] bg-white'
                      }`}
                    >
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                    <span>{category === 'All' ? 'All Products' : category}</span>
                  </span>
                  <span className="tabular-nums text-xs text-[#8C8982]">{count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Price Range */}
      <div className="border-b border-[#E7E4DD] pb-5">
        <button
          type="button"
          onClick={() => toggleSection('price')}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55]">
            Price
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#8C8982] transition-transform ${
              openSections.price ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSections.price && (
          <div className="mt-3.5 space-y-3">
            <div>
              <input
                type="range"
                min={catalogPriceBounds.min}
                max={sliderCeiling}
                value={Math.min(Math.max(activeSliderMax, catalogPriceBounds.min), sliderCeiling)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMaxPrice(val >= sliderCeiling ? '' : String(val));
                }}
                aria-label="Maximum price slider"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#E7E4DD] accent-[#B8863B]"
              />
              <div className="tabular-nums mt-1.5 flex justify-between text-[11px] font-medium text-[#8C8982]">
                <span>{formatCurrency(minPrice !== '' ? minPrice : catalogPriceBounds.min)}</span>
                <span>{formatCurrency(activeSliderMax)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="relative">
                <label htmlFor="min-price" className="sr-only">
                  Minimum price
                </label>
                <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-[#8C8982]">
                  ₹
                </span>
                <input
                  id="min-price"
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  className="h-9 w-full rounded-lg border border-[#E7E4DD] bg-[#FAFAF8] pl-6 pr-2.5 text-xs text-[#141413] placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="relative">
                <label htmlFor="max-price" className="sr-only">
                  Maximum price
                </label>
                <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-[#8C8982]">
                  ₹
                </span>
                <input
                  id="max-price"
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max"
                  className="h-9 w-full rounded-lg border border-[#E7E4DD] bg-[#FAFAF8] pl-6 pr-2.5 text-xs text-[#141413] placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rating Filter */}
      <div className="border-b border-[#E7E4DD] pb-5">
        <button
          type="button"
          onClick={() => toggleSection('rating')}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55]">
            Rating
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#8C8982] transition-transform ${
              openSections.rating ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSections.rating && (
          <div className="mt-3 space-y-1">
            {[4, 3, 2, 1].map((ratingValue) => {
              const active = minRating === ratingValue;
              return (
                <button
                  key={ratingValue}
                  type="button"
                  onClick={() => setMinRating(active ? 0 : ratingValue)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                    active ? 'bg-[#F2EFE9] font-semibold text-[#141413]' : 'text-[#5C5A55] hover:bg-[#FAFAF8]'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      active
                        ? 'border-[#141413] bg-[#141413] text-white'
                        : 'border-[#D5D1C8] bg-white'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                  </span>
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx < ratingValue ? 'fill-[#B8863B] text-[#B8863B]' : 'text-[#D5D1C8]'
                        }`}
                      />
                    ))}
                  </span>
                  <span>&amp; Up</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Availability */}
      <div className="flex items-center justify-between gap-3 px-1 py-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55]">
          In Stock Only
        </span>
        <button
          type="button"
          role="switch"
          aria-label="In Stock Only"
          aria-checked={inStockOnly}
          onClick={() => setInStockOnly((prev) => !prev)}
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
            inStockOnly ? 'bg-[#141413]' : 'bg-[#D5D1C8]'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
              inStockOnly ? 'translate-x-4.5' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-4">
          <BackButton label="Back to Home" fallback="/" />
        </div>

        {/* Header & Centered Search Bar */}
        <div className="border-b border-[#E7E4DD] pb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C8982]">
            ShopNest Catalog
          </p>
          <h1 className="font-editorial mt-2 text-3xl font-semibold text-[#141413] sm:text-4xl">
            Curated Collection
          </h1>

          <div ref={searchBoxRef} className="mx-auto mt-6 max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
              <input
                type="text"
                aria-label="Search products"
                value={searchTerm}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setSearchFocused(true);
                  updateUrlParam('q', e.target.value.trim(), '');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' || e.key === 'Enter') setSearchFocused(false);
                }}
                placeholder="Search shirts, shoes, ethnic wear, skincare, bags..."
                className="h-11 w-full rounded-full border border-[#E7E4DD] bg-white pl-11 pr-10 text-sm text-[#141413] shadow-xs placeholder:text-[#8C8982] focus:border-[#141413] focus:outline-none"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    updateUrlParam('q', '', '');
                  }}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8C8982] hover:text-[#141413]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {/* Live Related Search Suggestions */}
              {showShopSuggestions && (
                <div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border border-[#E7E4DD] bg-white text-left shadow-xl">
                  {shopSuggestions.matchingCategories.length > 0 && (
                    <div className="border-b border-[#E7E4DD] bg-[#FAFAF8] px-4 py-2.5">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8C8982]">
                        Related Categories
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {shopSuggestions.matchingCategories.map((cat) => (
                          <button
                            key={cat.name}
                            type="button"
                            onClick={() => {
                              handleCategoryChange(cat.name);
                              setSearchFocused(false);
                            }}
                            className="rounded-full border border-[#E7E4DD] bg-white px-3 py-1 text-xs font-medium text-[#141413] hover:border-[#141413]"
                          >
                            {cat.name} ({cat.count})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {shopSuggestions.matchingProducts.length > 0 ? (
                    <div className="divide-y divide-[#E7E4DD]">
                      {shopSuggestions.matchingProducts.map((item) => (
                        <Link
                          key={item._id}
                          to={`/product/${item._id}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#FAFAF8]"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="h-11 w-9 shrink-0 overflow-hidden rounded-md bg-[#F3F4F6]">
                              {item.imageUrl && (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#141413]">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-[#8C8982]">{item.category}</p>
                            </div>
                          </div>
                          <span className="tabular-nums shrink-0 text-xs font-semibold text-[#141413]">
                            {formatCurrency(item.price)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="px-4 py-4 text-center text-xs text-[#5C5A55]">
                      No matching products found for &ldquo;{debouncedSearch.trim()}&rdquo;.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Popular Related Quick Chips */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              <span className="text-[11px] text-[#8C8982]">Try:</span>
              {['Shirts', 'Dresses', 'Shoes', 'Jeans', 'Skincare', 'Bags', 'Watches'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setSearchTerm(chip);
                    updateUrlParam('q', chip, '');
                    setSearchFocused(false);
                  }}
                  className="rounded-full border border-[#E7E4DD] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#5C5A55] hover:border-[#141413] hover:text-[#141413]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Tabs & Sort Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E4DD] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full border border-[#E7E4DD] bg-white px-4 py-1.5 text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>

            <div className="hidden flex-wrap items-center gap-1.5 sm:flex">
              {categories.map((cat) => {
                const active = selectedCategory.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#141413] text-[#FAFAF8]'
                        : 'text-[#5C5A55] hover:bg-[#F2EFE9] hover:text-[#141413]'
                    }`}
                  >
                    {cat === 'All' ? 'All Products' : cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-medium text-[#C43C35] hover:underline"
              >
                Clear Filters
              </button>
            )}

            <span className="tabular-nums text-xs text-[#8C8982]">
              {loading ? 'Loading...' : `${filteredProducts.length} product${filteredProducts.length === 1 ? '' : 's'}`}
            </span>

            <div className="relative">
              <select
                value={debouncedSearch.trim() && sortBy === 'newest' ? 'relevance' : sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                aria-label="Sort products"
                className="appearance-none rounded-full border border-[#E7E4DD] bg-white py-1.5 pl-4 pr-9 text-xs font-medium text-[#141413] focus:border-[#141413] focus:outline-none"
              >
                {debouncedSearch.trim() && <option value="relevance">Sort: Most Relevant</option>}
                <option value={debouncedSearch.trim() ? 'newest-explicit' : 'newest'}>Sort: Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C8982]" />
            </div>
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="mt-4 rounded-2xl border border-[#E7E4DD] bg-white p-5 lg:hidden">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#141413]">Filter Products</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded p-1 text-[#5C5A55] hover:bg-[#F2EFE9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterSidebarContent}
          </div>
        )}

        {/* API Error */}
        {error && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C43C35]/30 bg-[#C43C35]/5 px-5 py-4 text-sm text-[#C43C35]">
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
        )}

        {/* Main Content: Sidebar + 3-Col Product Grid */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-[#E7E4DD] bg-white p-6">
              {filterSidebarContent}
            </div>
          </aside>

          <div className="lg:col-span-9">
            <ProductGrid
              products={filteredProducts}
              loading={loading}
              skeletonCount={6}
              columnsClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
              emptyTitle={
                products.length === 0 ? 'Catalog is currently empty' : 'No matching products'
              }
              emptyDescription={
                products.length === 0
                  ? 'No products have been added to the ShopNest database yet.'
                  : 'Try adjusting your search query, category, or price range.'
              }
              emptyAction={
                hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="rounded-full bg-[#141413] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2926]"
                  >
                    Reset Filters
                  </button>
                ) : null
              }
            />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
