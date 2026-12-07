import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export function WishlistPage() {
  const { products, wishlistIds } = useStore();
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="marble-backdrop">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-[#F5C542] uppercase">
            Saved Items
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FAF7F0] tracking-tight">
            Your{' '}
            <span className="font-serif italic gold-text-gradient">Wishlist</span>
          </h1>
        </div>

        {savedProducts.length === 0 ? (
          <div className="gold-card-frame rounded-2xl p-12 text-center space-y-5">
            <div className="mx-auto w-14 h-14 rounded-full bg-[#1B160D] border border-[#F5C542]/35 flex items-center justify-center text-[#F5C542]">
              <Heart className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-[#FAF7F0]">No saved gadgets yet</h2>
              <p className="text-sm text-[#9E937C] max-w-md mx-auto">
                Tap the heart icon on any smartphone or accessory to keep it here for quick comparison and checkout.
              </p>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold gold-gradient-btn"
            >
              <span>Browse Phones &amp; Accessories</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
