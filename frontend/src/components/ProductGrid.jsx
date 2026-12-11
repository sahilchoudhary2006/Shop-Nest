import { PackageSearch } from 'lucide-react';
import ProductCard from './ProductCard';
import { ProductGridSkeleton } from './Loading';

export default function ProductGrid({
  products = [],
  loading = false,
  skeletonCount = 6,
  columnsClass = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  emptyTitle = 'No products found',
  emptyDescription = 'There are no products matching your view right now.',
  emptyAction = null,
}) {
  if (loading) {
    return <ProductGridSkeleton count={skeletonCount} columnsClass={columnsClass} />;
  }

  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E7E4DD] bg-white px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F2EFE9] text-[#5C5A55]">
          <PackageSearch className="h-6 w-6 stroke-[1.6]" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-[#141413]">{emptyTitle}</h3>
        <p className="mt-1.5 max-w-md text-sm text-[#5C5A55]">{emptyDescription}</p>
        {emptyAction && <div className="mt-6">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className={`grid gap-6 ${columnsClass}`}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
