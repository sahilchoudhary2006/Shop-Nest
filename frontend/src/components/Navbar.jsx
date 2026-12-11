import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import useDebounce from '../hooks/useDebounce';
import { getProducts } from '../services/productService';
import { getSearchSuggestions } from '../utils/productSearch';
import { formatCurrency } from '../utils/formatCurrency';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();

  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [catalog, setCatalog] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const accountDropdownRef = useRef(null);
  const searchDropdownRef = useRef(null);
  const debouncedQuery = useDebounce(searchQuery, 140);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((data) => {
        if (active) setCatalog(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
      if (searchDropdownRef.current && !searchDropdownRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo(
    () => getSearchSuggestions(catalog, debouncedQuery, 5),
    [catalog, debouncedQuery]
  );

  const showSuggestions = searchFocused && debouncedQuery.trim().length > 0;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    setSearchFocused(false);
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const handleLogout = () => {
    logout();
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="relative z-30 w-full border-b border-[#E7E4DD] bg-[#FAFAF8]/95 backdrop-blur-md">
      {showAnnouncement && (
        <div className="relative bg-[#141413] px-8 py-2 text-center text-xs font-medium tracking-wide text-[#FAFAF8]">
          <span>Complimentary express shipping on curated orders • Secure checkout via Razorpay</span>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#A3A098] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-[#141413] hover:bg-[#F2EFE9] md:hidden"
            aria-label="Toggle utility menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#141413] text-xs font-semibold tracking-wider text-[#FAFAF8]">
              SN
            </span>
            <span className="font-editorial text-xl font-semibold tracking-tight text-[#141413]">
              ShopNest
            </span>
          </Link>
        </div>

        {/* Center: Smart Search Bar with Instant Suggestions */}
        <div ref={searchDropdownRef} className="relative hidden flex-1 md:block md:max-w-md lg:max-w-lg">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
            <input
              type="text"
              aria-label="Search products"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setSearchFocused(false);
              }}
              placeholder="Search shirts, dresses, shoes, skincare..."
              className="h-10 w-full rounded-full border border-[#E7E4DD] bg-white pl-10 pr-9 text-sm text-[#141413] placeholder:text-[#8C8982] focus:border-[#141413] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8C8982] hover:text-[#141413]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          {showSuggestions && (
            <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-[#E7E4DD] bg-white shadow-xl">
              {suggestions.matchingCategories.length > 0 && (
                <div className="border-b border-[#E7E4DD] bg-[#FAFAF8] px-4 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8C8982]">
                    Matching Categories
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {suggestions.matchingCategories.map((cat) => (
                      <Link
                        key={cat.name}
                        to={`/shop?category=${encodeURIComponent(cat.name)}`}
                        onClick={() => setSearchFocused(false)}
                        className="rounded-full border border-[#E7E4DD] bg-white px-3 py-1 text-xs font-medium text-[#141413] hover:border-[#141413]"
                      >
                        {cat.name} ({cat.count})
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {suggestions.matchingProducts.length > 0 ? (
                <div className="divide-y divide-[#E7E4DD]">
                  {suggestions.matchingProducts.map((item) => (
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
                          <p className="truncate text-xs font-semibold text-[#141413]">{item.name}</p>
                          <p className="text-[11px] text-[#8C8982]">{item.category}</p>
                        </div>
                      </div>
                      <span className="tabular-nums shrink-0 text-xs font-semibold text-[#141413]">
                        {formatCurrency(item.price)}
                      </span>
                    </Link>
                  ))}

                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="flex w-full items-center justify-between bg-[#FAFAF8] px-4 py-2.5 text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9]"
                  >
                    <span>
                      View all {suggestions.totalMatches} result
                      {suggestions.totalMatches === 1 ? '' : 's'} for &ldquo;{debouncedQuery.trim()}&rdquo;
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="px-4 py-5 text-center text-xs text-[#5C5A55]">
                  No direct matches found for &ldquo;{debouncedQuery.trim()}&rdquo;.{' '}
                  <Link
                    to="/shop"
                    onClick={() => setSearchFocused(false)}
                    className="font-semibold text-[#141413] underline"
                  >
                    Browse all products
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Account & Cart */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/shop"
            className="hidden text-xs font-semibold uppercase tracking-wider text-[#5C5A55] hover:text-[#141413] sm:inline-flex"
          >
            All Products
          </Link>

          {/* Account Menu */}
          <div className="relative" ref={accountDropdownRef}>
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E7E4DD] bg-white px-3 text-sm font-medium text-[#141413] hover:bg-[#F2EFE9]"
                >
                  <User className="h-4 w-4 text-[#5C5A55]" />
                  <span className="hidden max-w-[96px] truncate sm:inline">
                    {user?.name?.split(' ')[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#8C8982]" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-[#E7E4DD] bg-white p-1.5 shadow-lg">
                    <div className="border-b border-[#E7E4DD] px-3 py-2">
                      <p className="truncate text-sm font-medium text-[#141413]">{user?.name}</p>
                      <p className="truncate text-xs text-[#8C8982]">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        to="/orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#141413] hover:bg-[#F2EFE9]"
                      >
                        <Package className="h-4 w-4 text-[#5C5A55]" />
                        My Orders
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#B8863B] hover:bg-[#F2EFE9]"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#C43C35] hover:bg-[#C43C35]/5"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E7E4DD] bg-white px-3.5 text-sm font-medium text-[#141413] hover:bg-[#F2EFE9]"
              >
                <User className="h-4 w-4 text-[#5C5A55]" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}
          </div>

          {/* Cart Button */}
          <Link
            to="/cart"
            className="relative inline-flex h-9 items-center gap-2 rounded-full bg-[#141413] px-3.5 text-sm font-medium text-[#FAFAF8] hover:bg-[#2A2926]"
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B8863B] px-1.5 text-[11px] font-semibold text-white">
              {totalItems}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Search & Account Utility Drawer (Categories remain visible outside in CategoryNav) */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E7E4DD] bg-[#FAFAF8] px-4 py-4 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
            <input
              type="text"
              aria-label="Search products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shirts, dresses, shoes..."
              className="h-10 w-full rounded-full border border-[#E7E4DD] bg-white pl-9 pr-4 text-sm text-[#141413] placeholder:text-[#8C8982] focus:border-[#141413] focus:outline-none"
            />
          </form>

          <nav className="flex flex-col gap-1">
            <Link
              to="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#141413] hover:bg-[#F2EFE9]"
            >
              Shop All Products
            </Link>
            <Link
              to="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#5C5A55] hover:bg-[#F2EFE9]"
            >
              My Orders
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#B8863B] hover:bg-[#F2EFE9]"
              >
                Admin Dashboard
              </Link>
            )}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#C43C35] hover:bg-[#C43C35]/5"
              >
                Sign Out
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#141413] hover:bg-[#F2EFE9]"
              >
                Sign In / Register
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
