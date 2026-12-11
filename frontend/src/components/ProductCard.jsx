import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, PackageOpen, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/formatCurrency';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [feedback, setFeedback] = useState('');

  const isOutOfStock = Number(product.stock) <= 0;
  const isLowStock = Number(product.stock) > 0 && Number(product.stock) <= 5;

  const handleAdd = (e) => {
    e.preventDefault();
    if (isOutOfStock) return;
    const result = addToCart(product, 1);
    if (result.added) {
      setFeedback('');
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    } else if (result.reason) {
      setFeedback(result.reason);
      setTimeout(() => setFeedback(''), 2000);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E7E4DD] bg-white p-3.5 transition-shadow hover:shadow-md">
      <Link
        to={`/product/${product._id}`}
        className="relative block aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#F3F4F6]"
      >
        {product.imageUrl && !imgError ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#8C8982]">
            <PackageOpen className="h-8 w-8 stroke-[1.5]" />
            <span className="text-xs">No Image</span>
          </div>
        )}

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {product.category && (
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-[#141413] backdrop-blur-sm">
              {product.category}
            </span>
          )}
        </div>

        {isOutOfStock ? (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-[#141413]/85 px-2.5 py-0.5 text-[11px] font-medium text-white">
            Sold Out
          </span>
        ) : isLowStock ? (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-[#B8863B] px-2.5 py-0.5 text-[11px] font-medium text-white">
            Only {product.stock} left
          </span>
        ) : null}
      </Link>

      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${product._id}`}
            className="line-clamp-1 text-sm font-semibold text-[#141413] hover:text-[#B8863B]"
          >
            {product.name}
          </Link>
          <span className="tabular-nums shrink-0 text-sm font-semibold text-[#141413]">
            {formatCurrency(product.price)}
          </span>
        </div>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5C5A55]">
          {product.description}
        </p>

        {Number(product.numOfReviews) > 0 || Number(product.ratings) > 0 ? (
          <div className="mt-2.5 flex items-center gap-1 text-xs text-[#5C5A55]">
            <Star className="h-3.5 w-3.5 fill-[#B8863B] text-[#B8863B]" />
            <span className="tabular-nums font-medium text-[#141413]">
              {Number(product.ratings || 0).toFixed(1)}
            </span>
            <span className="text-[#8C8982]">({product.numOfReviews || 0})</span>
          </div>
        ) : null}

        <div className="mt-auto pt-4">
          {feedback && <p className="mb-1.5 text-[11px] font-medium text-[#C27D1A]">{feedback}</p>}
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAdd}
            className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold tracking-wide transition-colors ${
              isOutOfStock
                ? 'cursor-not-allowed bg-[#F3F4F6] text-[#8C8982]'
                : justAdded
                  ? 'bg-[#1E7E5A] text-white'
                  : 'bg-[#F2EFE9] text-[#141413] hover:bg-[#141413] hover:text-[#FAFAF8]'
            }`}
          >
            {isOutOfStock ? (
              <span>Out of Stock</span>
            ) : justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added to Cart</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
