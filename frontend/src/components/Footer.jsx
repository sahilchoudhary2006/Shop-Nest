import { Link } from 'react-router-dom';
import { ChevronUp, ShieldCheck } from 'lucide-react';

const LEGAL_LINKS = [
  { label: 'TERMS & CONDITIONS', to: '/policies/terms' },
  { label: 'PRIVACY POLICY', to: '/policies/privacy' },
  { label: 'RETURN POLICY', to: '/policies/returns' },
  { label: 'COOKIE POLICY', to: '/policies/cookies' },
  { label: 'SHIPPING POLICY', to: '/policies/shipping' },
  { label: 'CORPORATE', to: '/policies/corporate' },
  { label: 'IN-STORE POLICY', to: '/policies/in-store' },
];

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer>
      {/* Main Editorial Footer */}
      <div className="border-t border-[#2A2926] bg-[#141413] text-[#FAFAF8]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAFAF8] text-xs font-semibold tracking-wider text-[#141413]">
                  SN
                </span>
                <span className="font-editorial text-xl font-semibold tracking-tight text-[#FAFAF8]">
                  ShopNest
                </span>
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A3A098]">
                Thoughtfully curated essentials crafted for modern everyday living. Minimal aesthetics, transparent pricing, and reliable delivery.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#2E2D2A] bg-[#1D1C1A] px-3.5 py-1.5 text-xs text-[#D5D1C8]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#B8863B]" />
                <span>Verified Razorpay Payments</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#8C8982]">
                  Explore
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D5D1C8]">
                  <li>
                    <Link to="/shop" className="hover:text-white">
                      All Products
                    </Link>
                  </li>
                  <li>
                    <Link to="/shop?sort=newest" className="hover:text-white">
                      New Arrivals
                    </Link>
                  </li>
                  <li>
                    <Link to="/shop?sort=rating" className="hover:text-white">
                      Featured Edit
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#8C8982]">
                  Account
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D5D1C8]">
                  <li>
                    <Link to="/login" className="hover:text-white">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="hover:text-white">
                      Create Account
                    </Link>
                  </li>
                  <li>
                    <Link to="/orders" className="hover:text-white">
                      Order History
                    </Link>
                  </li>
                  <li>
                    <Link to="/cart" className="hover:text-white">
                      Shopping Cart
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#8C8982]">
                  Support
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D5D1C8]">
                  <li>
                    <span className="text-[#A3A098]">support@shopnest.store</span>
                  </li>
                  <li>
                    <span className="text-[#A3A098]">Mon–Sat, 9 AM – 6 PM IST</span>
                  </li>
                  <li>
                    <span className="text-[#A3A098]">Pan-India Delivery</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#2A2926] pt-6 text-xs text-[#8C8982] sm:flex-row sm:items-center">
            <p>&copy; {new Date().getFullYear()} ShopNest. All rights reserved.</p>
            <p>Crafted with warm minimalism.</p>
          </div>
        </div>
      </div>

      {/* Westside-Inspired Legal Strip & Back-to-Top Control */}
      <div className="border-t border-[#E7E4DD] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Legal and policy links"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-[11px] font-medium tracking-[0.12em] text-[#5C5A55] hover:text-[#141413]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#141413] text-white hover:bg-[#2A2926]"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
