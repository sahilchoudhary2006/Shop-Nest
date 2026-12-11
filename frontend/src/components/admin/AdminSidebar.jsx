import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Box,
  LogOut,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: BarChart3 },
  { id: 'products', label: 'Products', icon: Box },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'users', label: 'Users', icon: Users },
];

export default function AdminSidebar({
  activeTab,
  onTabChange,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const sidebarBody = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6">
      <div>
        <div className="flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#141413] text-xs font-semibold tracking-wider text-[#FAFAF8]">
              SN
            </span>
            <div>
              <span className="font-editorial block text-lg font-semibold leading-none text-[#141413]">
                ShopNest
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#B8863B]">
                Admin
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-[#5C5A55] hover:bg-[#F2EFE9] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-8 px-3 text-[10px] font-semibold uppercase tracking-widest text-[#8C8982]">
          Management
        </p>
        <nav className="mt-2 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onTabChange(id);
                  onCloseMobile?.();
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#141413] text-[#FAFAF8]'
                    : 'text-[#5C5A55] hover:bg-[#F2EFE9] hover:text-[#141413]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-[#E7E4DD] pt-4">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#5C5A55] hover:bg-[#F2EFE9] hover:text-[#141413]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Store</span>
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#C43C35] hover:bg-[#C43C35]/5"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E7E4DD] bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarBody}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#141413]/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] border-r border-[#E7E4DD] bg-white shadow-xl">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
