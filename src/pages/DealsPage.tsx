import { Link } from 'react-router-dom';
import { ArrowRight, Tag } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export function DealsPage() {
  const { products, addToCart } = useStore();
  const dealProducts = products.filter((p) => p.isDeal);

  const handleAddStarterBundle = () => {
    addToCart('adm-iphone-15-pro-max', '256GB Deep Purple', 1, false);
    addToCart('adm-aramid-armor-case', 'iPhone 15 Pro Max', 1, false);
    addToCart('adm-gan-65w-charger-kit', 'US/Global Plug + 2m Cable', 1, true);
  };

  return (
    <div className="marble-backdrop">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.18em] text-[#F5C542] uppercase">
              Special Offers
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FAF7F0] tracking-tight">
              Amazing Gadget{' '}
              <span className="font-serif italic gold-text-gradient">Deals</span>
            </h1>
            <p className="text-sm sm:text-base text-[#C4B89E] max-w-2xl">
              Direct manufacturer savings on flagship phones, MagSafe accessories, audio devices, and fast-charging bundles. Use code{' '}
              <strong className="text-[#FFE078]">ADM10</strong> in cart for an extra 10% off.
            </p>
          </div>

          <Link
            to="/search"
            className="self-start md:self-auto inline-flex items-center gap-2 text-sm font-semibold text-[#F5C542] hover:text-[#FFE078]"
          >
            <span>Search Full Catalog</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>

        {/* Featured Bundle Offer */}
        <section className="gold-card-frame rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 flex items-center justify-center bg-[#090704] rounded-xl p-4">
            <img
              src="/assets/extracted/prod-iphone.png"
              alt="iPhone 15 Pro Max Phone and Accessories Bundle"
              referrerPolicy="no-referrer"
              className="h-56 w-auto object-contain"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5C542]">
              <Tag className="w-4 h-4" aria-hidden="true" />
              <span>Flagship Phone + Accessories Pack</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FAF7F0]">
              iPhone 15 Pro Max + Kevlar Case + 65W GaN Kit
            </h2>
            <p className="text-sm text-[#C4B89E] leading-relaxed">
              Add all three items to your online cart in one click: 256GB Titanium iPhone 15 Pro Max, Aramid MagSafe Armor Case, and 65W 3-Port GaN Charger with braided USB-C cable.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div className="tabular-nums">
                <span className="text-2xl font-extrabold text-[#FFE078]">$1,233</span>
                <span className="ml-2 text-sm text-[#8E8470] line-through">$1,343</span>
              </div>
              <button
                type="button"
                onClick={handleAddStarterBundle}
                className="px-6 py-3 rounded-full text-sm font-bold gold-gradient-btn"
              >
                Add Complete Bundle to Cart
              </button>
            </div>
          </div>
        </section>

        {/* All Active Price Drops */}
        <section className="space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#FAF7F0]">
            Current Price Drops ({dealProducts.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {dealProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
