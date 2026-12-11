import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, PackageOpen, X } from 'lucide-react';
import { getProducts } from '../services/productService';
import { formatCurrency } from '../utils/formatCurrency';
import { searchProducts } from '../utils/productSearch';

const CATEGORY_MENU = [
  {
    id: 'new-in',
    label: 'NEW IN',
    to: '/shop?sort=newest',
    keywords: [],
    columns: [
      {
        heading: 'Highlights',
        items: [
          { label: 'Latest Arrivals', to: '/shop?sort=newest' },
          { label: 'Top Rated Edit', to: '/shop?sort=rating' },
          { label: 'All Products', to: '/shop' },
        ],
      },
    ],
  },
  {
    id: 'woman',
    label: 'WOMAN',
    to: '/shop?q=woman',
    keywords: ['woman', 'women', 'western', 'ethnic', 'dress', 'tops', 'skirt', 'kurta'],
    columns: [
      {
        heading: 'Apparel',
        items: [
          { label: 'Western Wear', query: 'Western Wear' },
          { label: 'Ethnic Wear', query: 'Ethnic Wear' },
          { label: 'Tops & Shirts', query: 'Tops' },
          { label: 'Dresses', query: 'Dresses' },
        ],
      },
      {
        heading: 'Denim, Footwear & More',
        items: [
          { label: 'Jeans', query: 'Jeans' },
          { label: 'Footwear', query: 'Footwear' },
          { label: 'Accessories', query: 'Accessories' },
        ],
      },
    ],
  },
  {
    id: 'man',
    label: 'MAN',
    to: '/shop?q=man',
    keywords: ['man', 'men', 't-shirt', 'shirt', 'trouser', 'jacket', 'denim'],
    columns: [
      {
        heading: 'Clothing',
        items: [
          { label: 'T-Shirts', query: 'T-Shirts' },
          { label: 'Shirts', query: 'Shirts' },
          { label: 'Jeans', query: 'Jeans' },
          { label: 'Trousers', query: 'Trousers' },
          { label: 'Jackets', query: 'Jackets' },
        ],
      },
      {
        heading: 'Footwear & Extras',
        items: [
          { label: 'Footwear', query: 'Footwear' },
          { label: 'Accessories', query: 'Accessories' },
        ],
      },
    ],
  },
  {
    id: 'teens',
    label: 'TEENS',
    to: '/shop?q=teens',
    keywords: ['teen', 'teens', 'hoodie', 'sneaker', 'street'],
    columns: [
      {
        heading: 'Collection Preview',
        items: [
          { label: 'Casual Tees & Tops', query: 'Tees' },
          { label: 'Denim & Bottoms', query: 'Jeans' },
          { label: 'Everyday Layers', query: 'Hoodies' },
        ],
      },
    ],
  },
  {
    id: 'kids',
    label: 'KIDS',
    to: '/shop?q=kids',
    keywords: ['kid', 'kids', 'junior', 'children'],
    columns: [
      {
        heading: 'Collection Preview',
        items: [
          { label: 'Everyday Sets', query: 'Kids' },
          { label: 'Playwear', query: 'Playwear' },
          { label: 'Kids Footwear', query: 'Footwear' },
        ],
      },
    ],
  },
  {
    id: 'home',
    label: 'HOME',
    to: '/shop?q=home',
    keywords: ['home', 'living', 'decor', 'linen', 'ceramic', 'cushion'],
    columns: [
      {
        heading: 'Collection Preview',
        items: [
          { label: 'Living & Decor', query: 'Home' },
          { label: 'Bedding & Linen', query: 'Linen' },
          { label: 'Dining & Ceramics', query: 'Dining' },
        ],
      },
    ],
  },
  {
    id: 'beauty',
    label: 'BEAUTY',
    to: '/shop?q=beauty',
    keywords: ['beauty', 'skin', 'fragrance', 'care', 'serum'],
    columns: [
      {
        heading: 'Collection Preview',
        items: [
          { label: 'Skincare Essentials', query: 'Skincare' },
          { label: 'Fragrances', query: 'Fragrance' },
          { label: 'Body Care', query: 'Beauty' },
        ],
      },
    ],
  },
  {
    id: 'accessories',
    label: 'ACCESSORIES',
    to: '/shop?q=accessories',
    keywords: ['accessories', 'bag', 'belt', 'watch', 'sunglasses', 'jewellery'],
    columns: [
      {
        heading: 'Collection Preview',
        items: [
          { label: 'Bags & Totes', query: 'Bags' },
          { label: 'Belts & Wallets', query: 'Accessories' },
          { label: 'Everyday Accents', query: 'Watches' },
        ],
      },
    ],
  },
];

export default function CategoryNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const closeTimerRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [activeDesktopId, setActiveDesktopId] = useState(null);
  const [activeMobileId, setActiveMobileId] = useState(null);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((data) => {
        if (active) setProducts(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Close menus on route change or Escape key
  useEffect(() => {
    setActiveDesktopId(null);
    setActiveMobileId(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveDesktopId(null);
        setActiveMobileId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const liveCategoriesMap = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const cat = p.category?.trim();
      if (!cat) continue;
      const lower = cat.toLowerCase();
      if (!map.has(lower)) {
        map.set(lower, { name: cat, count: 1 });
      } else {
        map.get(lower).count += 1;
      }
    }
    return map;
  }, [products]);

  const liveCategories = useMemo(
    () => Array.from(liveCategoriesMap.values()),
    [liveCategoriesMap]
  );

  const resolveItemLink = (subItem) => {
    if (subItem.to) return subItem.to;
    const query = subItem.query || subItem.label;
    const exactLive = liveCategoriesMap.get(query.toLowerCase());
    if (exactLive) {
      return `/shop?category=${encodeURIComponent(exactLive.name)}`;
    }
    return `/shop?q=${encodeURIComponent(query)}`;
  };

  const countMatchesForQuery = (query) => {
    if (!query || !products.length) return 0;
    return searchProducts(products, query).length;
  };

  const resolveDepartmentLink = (dept) => {
    if (dept.id === 'new-in') return '/shop?sort=newest';
    const exactLive = liveCategoriesMap.get(dept.label.toLowerCase());
    if (exactLive) return `/shop?category=${encodeURIComponent(exactLive.name)}`;
    return dept.to;
  };

  const getDepartmentProducts = (dept) => {
    if (!products.length) return [];
    if (dept.id === 'new-in') {
      return [...products]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 3);
    }
    const categoryExact = products.filter(
      (p) => (p.category || '').trim().toLowerCase() === dept.label.toLowerCase()
    );
    if (categoryExact.length > 0) return categoryExact.slice(0, 3);
    return searchProducts(products, dept.label)
      .slice(0, 3)
      .map((entry) => entry.product);
  };

  const cancelCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveDesktopId(null);
    }, 90);
  };

  const handleDesktopMouseEnter = (id) => {
    cancelCloseTimer();
    setActiveDesktopId(id);
  };

  const handleDesktopClick = (dept) => {
    if (activeDesktopId === dept.id) {
      setActiveDesktopId(null);
      navigate(resolveDepartmentLink(dept));
    } else {
      cancelCloseTimer();
      setActiveDesktopId(dept.id);
    }
  };

  const activeDesktopDept = useMemo(
    () => CATEGORY_MENU.find((d) => d.id === activeDesktopId) || null,
    [activeDesktopId]
  );

  const activeMobileDept = useMemo(
    () => CATEGORY_MENU.find((d) => d.id === activeMobileId) || null,
    [activeMobileId]
  );

  const isDeptRouteActive = (dept) => {
    const params = new URLSearchParams(location.search);
    if (location.pathname !== '/shop') return false;
    if (dept.id === 'new-in') return params.get('sort') === 'newest';
    const cat = (params.get('category') || '').toLowerCase();
    const q = (params.get('q') || '').toLowerCase();
    return cat === dept.label.toLowerCase() || q === dept.label.toLowerCase();
  };

  return (
    <div
      className="relative z-20 w-full border-b border-[#E7E4DD] bg-white"
      onMouseLeave={scheduleClose}
      onMouseEnter={cancelCloseTimer}
    >
      {/* Desktop Horizontal Bar */}
      <nav
        aria-label="Product categories"
        className="mx-auto hidden h-11 max-w-7xl items-center justify-center gap-7 px-6 md:flex lg:gap-10"
      >
        {CATEGORY_MENU.map((dept) => {
          const isOpen = activeDesktopId === dept.id;
          const isCurrent = isDeptRouteActive(dept);

          return (
            <div
              key={dept.id}
              onMouseEnter={() => handleDesktopMouseEnter(dept.id)}
              className="flex h-full items-center"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => handleDesktopClick(dept)}
                className={`relative flex h-full items-center gap-1 text-[11px] tracking-[0.14em] uppercase transition-colors lg:text-xs ${
                  isOpen || isCurrent
                    ? 'font-semibold text-[#0D0D0C]'
                    : 'font-medium text-[#3F3E3A] hover:text-[#0D0D0C]'
                }`}
              >
                <span>{dept.label}</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#0D0D0C]' : 'text-[#75726B]'
                  }`}
                />
                {(isOpen || isCurrent) && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#141413]" />
                )}
              </button>
            </div>
          );
        })}
      </nav>

      {/* Desktop Full-Width Mega Menu */}
      <div
        className={`absolute left-0 right-0 top-full z-40 hidden border-b border-[#E7E4DD] bg-white shadow-lg transition-all duration-200 ease-out md:block ${
          activeDesktopDept
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-1 opacity-0'
        }`}
      >
        {activeDesktopDept && (
          <div className="mx-auto grid max-w-7xl gap-8 px-8 py-8 lg:grid-cols-12">
            {/* Curated Subcategory Columns */}
            <div className="grid gap-8 sm:grid-cols-2 lg:col-span-5">
              {activeDesktopDept.columns.map((col) => (
                <div key={col.heading}>
                  <p className="border-b border-[#E7E4DD] pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8C8982]">
                    {col.heading}
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {col.items.map((sub) => {
                      const matchCount = sub.query ? countMatchesForQuery(sub.query) : null;
                      return (
                        <li key={sub.label}>
                          <Link
                            to={resolveItemLink(sub)}
                            onClick={() => setActiveDesktopId(null)}
                            className="group flex items-center justify-between text-sm text-[#141413] hover:text-[#B8863B]"
                          >
                            <span>{sub.label}</span>
                            {matchCount !== null && (
                              <span className="text-[10px] font-medium uppercase tracking-wider text-[#8C8982]">
                                {matchCount > 0 ? `${matchCount}` : 'Upcoming'}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            {/* Live Store Categories from Backend */}
            <div className="lg:col-span-3">
              <p className="border-b border-[#E7E4DD] pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8C8982]">
                In Store Categories
              </p>
              {liveCategories.length > 0 ? (
                <ul className="mt-3 space-y-2.5">
                  {liveCategories.map((cat) => (
                    <li key={cat.name}>
                      <Link
                        to={`/shop?category=${encodeURIComponent(cat.name)}`}
                        onClick={() => setActiveDesktopId(null)}
                        className="flex items-center justify-between text-sm text-[#141413] hover:text-[#B8863B]"
                      >
                        <span>{cat.name}</span>
                        <span className="tabular-nums text-xs text-[#8C8982]">{cat.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-[#8C8982]">
                  Live backend categories will appear here automatically as products are published.
                </p>
              )}

              <Link
                to={resolveDepartmentLink(activeDesktopDept)}
                onClick={() => setActiveDesktopId(null)}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#141413] hover:text-[#B8863B]"
              >
                <span>Shop {activeDesktopDept.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Live Matching Product Highlights */}
            <div className="lg:col-span-4">
              <p className="border-b border-[#E7E4DD] pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8C8982]">
                {activeDesktopDept.id === 'new-in' ? 'Just Arrived' : 'Featured in Store'}
              </p>
              {(() => {
                const featured = getDepartmentProducts(activeDesktopDept);
                if (!featured.length) {
                  return (
                    <div className="mt-3 flex items-center gap-3 rounded-xl border border-dashed border-[#E7E4DD] bg-[#FAFAF8] p-4 text-xs text-[#5C5A55]">
                      <PackageOpen className="h-5 w-5 shrink-0 text-[#8C8982]" />
                      <span>
                        No live items under {activeDesktopDept.label.toLowerCase()} yet.{' '}
                        <Link
                          to="/shop"
                          onClick={() => setActiveDesktopId(null)}
                          className="font-semibold text-[#141413] underline"
                        >
                          Browse full catalog
                        </Link>
                      </span>
                    </div>
                  );
                }

                return (
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    {featured.map((prod) => (
                      <Link
                        key={prod._id}
                        to={`/product/${prod._id}`}
                        onClick={() => setActiveDesktopId(null)}
                        className="group block"
                      >
                        <div className="aspect-[4/5] overflow-hidden rounded-lg bg-[#F3F4F6]">
                          {prod.imageUrl ? (
                            <img
                              src={prod.imageUrl}
                              alt={prod.name}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : null}
                        </div>
                        <p className="mt-1.5 truncate text-xs font-medium text-[#141413] group-hover:text-[#B8863B]">
                          {prod.name}
                        </p>
                        <p className="tabular-nums text-[11px] text-[#5C5A55]">
                          {formatCurrency(prod.price)}
                        </p>
                      </Link>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Horizontally Scrollable Category Strip */}
      <div className="md:hidden">
        <nav
          aria-label="Mobile product categories"
          className="no-scrollbar flex h-11 items-center gap-6 overflow-x-auto px-4"
        >
          {CATEGORY_MENU.map((dept) => {
            const isOpen = activeMobileId === dept.id;
            const isCurrent = isDeptRouteActive(dept);

            return (
              <button
                key={dept.id}
                type="button"
                aria-expanded={isOpen}
                onClick={() => setActiveMobileId((prev) => (prev === dept.id ? null : dept.id))}
                className={`relative flex h-full shrink-0 items-center gap-1 whitespace-nowrap text-[11px] tracking-[0.14em] uppercase ${
                  isOpen || isCurrent ? 'font-semibold text-[#0D0D0C]' : 'font-medium text-[#3F3E3A]'
                }`}
              >
                <span>{dept.label}</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#0D0D0C]' : 'text-[#75726B]'
                  }`}
                />
                {(isOpen || isCurrent) && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#141413]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Expandable Accordion Panel */}
        {activeMobileDept && (
          <div className="border-t border-[#E7E4DD] bg-[#FAFAF8] px-4 py-4">
            <div className="mb-3 flex items-center justify-between">
              <Link
                to={resolveDepartmentLink(activeMobileDept)}
                onClick={() => setActiveMobileId(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#141413]"
              >
                <span>All {activeMobileDept.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setActiveMobileId(null)}
                aria-label="Close category accordion"
                className="rounded p-1 text-[#5C5A55]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {activeMobileDept.columns.map((col) => (
                <div key={col.heading}>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8C8982]">
                    {col.heading}
                  </p>
                  <ul className="mt-2 space-y-2">
                    {col.items.map((sub) => (
                      <li key={sub.label}>
                        <Link
                          to={resolveItemLink(sub)}
                          onClick={() => setActiveMobileId(null)}
                          className="block text-xs font-medium text-[#141413]"
                        >
                          {sub.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {liveCategories.length > 0 && (
              <div className="mt-4 border-t border-[#E7E4DD] pt-3">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8C8982]">
                  Live Categories
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {liveCategories.map((cat) => (
                    <Link
                      key={cat.name}
                      to={`/shop?category=${encodeURIComponent(cat.name)}`}
                      onClick={() => setActiveMobileId(null)}
                      className="rounded-full border border-[#E7E4DD] bg-white px-3 py-1 text-xs font-medium text-[#141413]"
                    >
                      {cat.name} ({cat.count})
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
