import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, ShoppingBag, Smartphone, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [imgFailed, setImgFailed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const wishlisted = isWishlisted(product.id);

  const handleQuickAdd = () => {
    addToCart(product.id, product.variants[0], 1, false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className="gold-card-frame rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div className="relative aspect-[4/3] w-full bg-[#110D08] overflow-hidden">
        <Link
          to={`/product/${product.id}`}
          className="block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542]"
        >
          {!imgFailed ? (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1C160C] to-[#0A0805] text-[#F5C542]">
              <Smartphone className="w-10 h-10 opacity-80" aria-hidden="true" />
              <span className="text-xs text-[#C4B89E] px-4 text-center">{product.name}</span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] ${
            wishlisted
              ? 'bg-[#F5C542] border-[#F5C542] text-[#140F05]'
              : 'bg-black/65 border-white/15 text-[#EDE8DC] hover:border-[#F5C542]/70 hover:text-[#F5C542]'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#AFA590]">
            <span className="truncate">
              {product.brand} · {product.categoryLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-[#F5C542] shrink-0 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="block text-base font-semibold text-[#FAF7F0] hover:text-[#FFE078] transition-colors leading-snug"
          >
            {product.name}
          </Link>

          <p className="text-xs text-[#9E937C] line-clamp-1">{product.shortSpec}</p>
        </div>

        <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-lg font-bold text-[#FAF7F0]">${product.price.toLocaleString()}</span>
            {product.originalPrice && (
              <span className="text-xs text-[#8E8470] line-through">
                ${product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleQuickAdd}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] ${
              !product.inStock
                ? 'bg-white/10 text-[#8E8470] cursor-not-allowed'
                : justAdded
                  ? 'bg-emerald-500 text-[#07140B]'
                  : 'gold-gradient-btn'
            }`}
          >
            {!product.inStock ? (
              <span>Out of Stock</span>
            ) : justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
