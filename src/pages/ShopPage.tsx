import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { CATEGORY_TILES } from '../data/products';
import { useStore } from '../context/StoreContext';

export function ShopPage() {
  const { products } = useStore();

  const phonesAndAccessories = products.filter(
    (p) => p.category === 'smartphones' || p.category === 'accessories'
  );
  const audioAndWearables = products.filter(
    (p) => p.category === 'audio' || p.category === 'wearables'
  );
  const gamingDronesPower = products.filter(
    (p) => p.category === 'gaming' || p.category === 'drones' || p.category === 'power'
  );

  return (
    <div className="marble-backdrop">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.18em] text-[#F5C542] uppercase">
              Full Catalog
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FAF7F0] tracking-tight">
              Shop All{' '}
              <span className="font-serif italic gold-text-gradient">Collections</span>
            </h1>
            <p className="text-sm sm:text-base text-[#C4B89E] max-w-2xl">
              Explore every smartphone, protective accessory, studio audio rig, wearable, and power essential available at ADM Communication.
            </p>
          </div>

          <Link
            to="/search"
            className="self-start md:self-auto inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold gold-gradient-btn"
          >
            <span>Open Advanced Search</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>

        {/* Category Jump Strip */}
        <section aria-label="Categories" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORY_TILES.map((tile) => (
            <Link
              key={tile.slug}
              to={`/search?category=${tile.slug}`}
              className="gold-card-frame rounded-xl p-3 flex flex-col gap-2 group"
            >
              <img
                src={tile.image}
                alt={tile.title}
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover rounded-lg"
              />
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-[#FAF7F0] group-hover:text-[#FFE078] line-clamp-2">
                  {tile.title}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#F5C542] shrink-0" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </section>

        {/* Collection 1 */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold text-[#FAF7F0]">
              Smartphones &amp; Essential Accessories
            </h2>
            <Link
              to="/search?category=smartphones"
              className="text-xs sm:text-sm font-semibold text-[#F5C542] hover:text-[#FFE078] whitespace-nowrap"
            >
              Filter Smartphones →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {phonesAndAccessories.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Collection 2 */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold text-[#FAF7F0]">
              Audio Devices &amp; Smart Wearables
            </h2>
            <Link
              to="/search?category=audio"
              className="text-xs sm:text-sm font-semibold text-[#F5C542] hover:text-[#FFE078] whitespace-nowrap"
            >
              Filter Audio →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {audioAndWearables.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Collection 3 */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold text-[#FAF7F0]">
              Gaming, Drones &amp; Power Gear
            </h2>
            <Link
              to="/search?category=power"
              className="text-xs sm:text-sm font-semibold text-[#F5C542] hover:text-[#FFE078] whitespace-nowrap"
            >
              Filter Power Gear →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {gamingDronesPower.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
