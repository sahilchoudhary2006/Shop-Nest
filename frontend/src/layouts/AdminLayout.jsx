import { useState } from 'react';
import { Menu, Search } from 'lucide-react';
import AdminSidebar from '../components/admin/AdminSidebar';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  children,
}) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#FAFAF8] text-[#141413]">
      <AdminSidebar
        activeTab={activeTab}
        onTabChange={onTabChange}
        onLogout={logout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E7E4DD] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-[#141413] hover:bg-[#F2EFE9] lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8982]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search products, orders, or users..."
                className="h-9 w-full rounded-full border border-[#E7E4DD] bg-[#FAFAF8] pl-9 pr-4 text-xs text-[#141413] placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-[#141413]">{user?.name}</p>
              <p className="text-[11px] text-[#8C8982]">Administrator</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#141413] text-xs font-semibold text-white">
              {(user?.name || 'A').slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
