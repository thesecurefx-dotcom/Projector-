import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Headphones,
  Play,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { CATEGORY_TILES } from '../data/products';

const TRUST_FEATURES = [
  {
    icon: Award,
    title: 'Top Quality',
    subtitle: 'Products',
  },
  {
    icon: ShieldCheck,
    title: 'Secure',
    subtitle: 'Shopping',
  },
  {
    icon: Truck,
    title: 'Fast & Reliable',
    subtitle: 'Delivery',
  },
  {
    icon: Headphones,
    title: '24/7',
    subtitle: 'Support',
  },
];

export function HomePage() {
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  return (
    <div className="marble-backdrop">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pb-10">
        {/* HERO SECTION */}
        <section className="relative pt-4 sm:pt-6 lg:pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-5 relative z-10">
              <div className="flex items-center gap-3 max-w-sm">
                <span className="text-xs sm:text-sm font-bold tracking-[0.16em] text-[#F5C542] uppercase whitespace-nowrap">
                  Next-Gen Gadgets
                </span>
                <span className="h-[1px] flex-1 bg-gradient-to-r from-[#F5C542]/80 to-transparent" />
              </div>

              <h1 className="text-[clamp(2.4rem,4.6vw,3.9rem)] font-extrabold leading-[1.06] tracking-tight text-[#FAF7F0] [text-wrap:balance]">
                Amazing Gadget{' '}
                <span className="font-serif italic font-bold gold-text-gradient pr-1">
                  Deals
                </span>{' '}
                &amp;{' '}
                <span className="font-serif italic font-bold gold-text-gradient pr-1">
                  Tech
                </span>{' '}
                Finds
              </h1>

              <p className="text-sm sm:text-base text-[#D3CBB8] leading-relaxed max-w-lg">
                Find exciting tech deals and useful gadgets worth checking out. Discover cool electronics, accessories, and innovative products for your home, work, and lifestyle.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-6">
                <Link
                  to="/search"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-extrabold tracking-wide uppercase gold-gradient-btn transition-transform active:scale-[0.98]"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => setVideoModalOpen(true)}
                  className="inline-flex items-center gap-3 group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] rounded-full pr-3 py-1"
                >
                  <span className="w-11 h-11 rounded-full bg-white text-[#140F05] flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.28)] group-hover:scale-105 transition-transform">
                    <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-sm font-bold text-[#FAF7F0] group-hover:text-[#FFE078] transition-colors">
                      Watch Collection
                    </span>
                    <span className="block text-xs text-[#C4B89E]">Play video</span>
                  </span>
                </button>
              </div>
            </div>

            {/* Right Showcase Stage matching the photo's gold-pedestal gadget cluster */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(245,197,66,0.24)_0%,rgba(212,155,39,0.06)_55%,transparent_75%)] blur-2xl"
              />
              <img
                src="/assets/extracted/hero-cluster.png"
                alt="ADM Communication flagship smartphone, studio headphones, smartwatch, wireless earbuds, portable speaker, drone, gaming controller, laptop, and power bank"
                referrerPolicy="no-referrer"
                className="relative z-10 w-full max-w-[580px] h-auto object-contain drop-shadow-[0_24px_45px_rgba(0,0,0,0.85)] [mask-image:radial-gradient(ellipse_92%_92%_at_52%_50%,black_62%,transparent_100%)]"
              />
            </div>
          </div>

          {/* 4-Column Trust Strip matching the photo */}
          <div className="mt-8 lg:mt-6 pt-5 border-t border-[#F5C542]/20 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {TRUST_FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full border border-[#F5C542]/80 bg-[#141008]/90 flex items-center justify-center text-[#F5C542] shrink-0 shadow-[0_0_16px_rgba(245,197,66,0.18)]">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs sm:text-sm font-bold text-[#FAF7F0]">{item.title}</p>
                    <p className="text-xs text-[#C4B89E]">{item.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SHOP BY CATEGORY SECTION */}
        <section className="mt-14 sm:mt-16" aria-labelledby="shop-by-category-heading">
          <div className="flex items-center gap-4 mb-6">
            <h2
              id="shop-by-category-heading"
              className="text-xl sm:text-2xl font-extrabold text-[#FAF7F0] whitespace-nowrap"
            >
              Shop By Category
            </h2>
            <span className="h-[1px] flex-1 bg-gradient-to-r from-[#F5C542]/70 via-[#F5C542]/25 to-transparent" />
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#EDE8DC] hover:text-[#FFE078] whitespace-nowrap shrink-0 transition-colors"
            >
              <span>View All Categories</span>
              <span className="w-6 h-6 rounded-full bg-[#F5C542] text-[#140F05] flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORY_TILES.map((tile) => (
              <Link
                key={tile.slug}
                to={`/search?category=${tile.slug}`}
                className="gold-card-frame rounded-xl overflow-hidden flex flex-col group transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542]"
              >
                <div className="aspect-[4/4.1] w-full overflow-hidden bg-[#120E08]">
                  <img
                    src={tile.image}
                    alt={tile.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="px-3 py-3 flex items-end justify-between gap-1.5 flex-1 bg-gradient-to-b from-[#110D07] to-[#0B0804]">
                  <span className="text-xs sm:text-[13px] font-bold text-[#FAF7F0] leading-tight group-hover:text-[#FFE078] transition-colors">
                    {tile.title}
                  </span>
                  <ArrowRight
                    className="w-3.5 h-3.5 text-[#F5C542] shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* BEST SELLERS PROMO BANNER */}
        <section className="mt-10 sm:mt-12" aria-labelledby="best-sellers-heading">
          <div className="gold-card-frame rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center">
            <div className="md:col-span-5 bg-[#090704] flex items-center justify-center p-4 sm:p-6">
              <img
                src="/assets/extracted/bestseller-earbuds.png"
                alt="Wireless earbuds with charging case on gold pedestal"
                referrerPolicy="no-referrer"
                className="w-full max-w-[360px] h-auto object-contain rounded-xl"
              />
            </div>

            <div className="md:col-span-7 p-6 sm:p-10 lg:p-12 space-y-4">
              <p className="text-xs sm:text-sm font-bold tracking-[0.18em] text-[#F5C542] uppercase">
                Best Sellers
              </p>

              <h2
                id="best-sellers-heading"
                className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#FAF7F0] leading-[1.1] [text-wrap:balance]"
              >
                Upgrade Your Tech{' '}
                <span className="font-serif italic font-bold gold-text-gradient">
                  Lifestyle.
                </span>
              </h2>

              <p className="text-sm sm:text-base text-[#D3CBB8]">
                Smart devices. Better living.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/search?category=audio"
                  className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full text-sm font-extrabold uppercase gold-gradient-btn"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/deals"
                  className="text-sm font-semibold text-[#F5C542] hover:text-[#FFE078] underline underline-offset-4"
                >
                  Explore Featured Deals
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Interactive Collection Video / Showcase Modal */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="ADM Communication Collection Showcase"
        >
          <div className="gold-card-frame rounded-2xl max-w-2xl w-full overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#FAF7F0]">
                ADM Communication 2026 Flagship Showcase
              </h3>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                aria-label="Close collection showcase"
                className="p-1.5 rounded-full text-[#C4B89E] hover:text-[#FAF7F0] hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="rounded-xl overflow-hidden bg-[#090704] border border-[#F5C542]/25 p-4 flex flex-col sm:flex-row items-center gap-6">
                <img
                  src="/assets/extracted/hero-cluster.png"
                  alt="Flagship tech collection"
                  referrerPolicy="no-referrer"
                  className="w-full sm:w-64 h-auto object-contain"
                />
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F5C542]">
                    Curated Highlights
                  </p>
                  <p className="text-sm text-[#D3CBB8] leading-relaxed">
                    Every device in our flagship lineup—from titanium 5G phones and MagSafe cases to studio ANC audio and 100W GaN power banks—is verified authentic and ready for same-day dispatch.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      to="/search"
                      onClick={() => setVideoModalOpen(false)}
                      className="px-5 py-2 rounded-full text-xs font-bold uppercase gold-gradient-btn"
                    >
                      Search Catalog
                    </Link>
                    <Link
                      to="/deals"
                      onClick={() => setVideoModalOpen(false)}
                      className="px-5 py-2 rounded-full text-xs font-semibold border border-[#F5C542]/45 text-[#FAF7F0] hover:bg-[#F5C542]/10"
                    >
                      View Deals
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
