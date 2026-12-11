import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-9 w-9',
  };

  return (
    <Loader2
      className={`animate-spin text-[#141413] ${sizes[size] || sizes.md} ${className}`}
      aria-label="Loading"
    />
  );
}

export function PageLoader({ label = 'Loading ShopNest...' }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 px-4 py-16">
      <Spinner size="lg" />
      <p className="text-sm font-medium tracking-wide text-[#5C5A55]">{label}</p>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-[#E7E4DD] bg-white p-3.5">
      <div className="skeleton-shimmer aspect-[4/5] w-full rounded-lg" />
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="skeleton-shimmer h-4 w-2/3 rounded" />
        <div className="skeleton-shimmer h-4 w-14 rounded" />
      </div>
      <div className="mt-2.5 skeleton-shimmer h-3 w-full rounded" />
      <div className="mt-1.5 skeleton-shimmer h-3 w-4/5 rounded" />
      <div className="mt-4 skeleton-shimmer h-10 w-full rounded-lg" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 6, columnsClass = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' }) {
  return (
    <div className={`grid gap-6 ${columnsClass}`}>
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E7E4DD] bg-white">
      <div className="border-b border-[#E7E4DD] bg-[#FAFAF8] px-5 py-3.5">
        <div className="skeleton-shimmer h-4 w-48 rounded" />
      </div>
      <div className="divide-y divide-[#E7E4DD]">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="grid gap-4 px-5 py-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }).map((__, c) => (
              <div key={c} className="skeleton-shimmer h-4 rounded" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default PageLoader;
