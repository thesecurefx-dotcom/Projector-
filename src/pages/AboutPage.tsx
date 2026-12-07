import { Link } from 'react-router-dom';
import { Award, Headphones, ShieldCheck, Truck } from 'lucide-react';

const PILLARS = [
  {
    icon: Award,
    title: 'Factory-Sealed Authenticity',
    detail:
      'Every smartphone, wearable, audio system, and charging kit is sourced directly from authorized global channels with verifiable serial numbers.',
  },
  {
    icon: ShieldCheck,
    title: '2-Year Hardware Protection',
    detail:
      'All ADM Communication devices come with transparent warranty registration and zero-hassle replacement support.',
  },
  {
    icon: Truck,
    title: 'Same-Day Express Dispatch',
    detail:
      'Orders placed before 4:00 PM ship the same business day with insured tracking and free delivery above $150.',
  },
  {
    icon: Headphones,
    title: '24/7 Specialist Support',
    detail:
      'Need help matching a MagSafe charger, aramid case, or unlocked 5G band? Our tech specialists are ready around the clock.',
  },
];

export function AboutPage() {
  return (
    <div className="marble-backdrop">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-bold tracking-[0.18em] text-[#F5C542] uppercase">
              About ADM Communication
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#FAF7F0] leading-tight [text-wrap:balance]">
              Built for Discerning{' '}
              <span className="font-serif italic gold-text-gradient">Tech</span> Enthusiasts
            </h1>
            <p className="text-sm sm:text-base text-[#D3CBB8] leading-relaxed">
              ADM Communication curates flagship smartphones, acoustic hardware, wearables, drones, and everyday mobile accessories under one luxury storefront. We pair competitive pricing with rigorous authenticity checks and specialist support.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/search"
                className="px-6 py-3 rounded-full text-sm font-bold gold-gradient-btn"
              >
                Explore Phones &amp; Accessories
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3 rounded-full text-sm font-semibold border border-[#F5C542]/45 text-[#FAF7F0] hover:bg-[#F5C542]/10"
              >
                Contact Our Team
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 gold-card-frame rounded-2xl p-6 flex items-center justify-center bg-[#090704]">
            <img
              src="/assets/extracted/hero-cluster.png"
              alt="ADM Communication product lineup"
              referrerPolicy="no-referrer"
              className="w-full max-w-md h-auto object-contain"
            />
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="gold-card-frame rounded-2xl p-6 space-y-3">
                <div className="w-11 h-11 rounded-full border border-[#F5C542]/70 bg-[#141008] flex items-center justify-center text-[#F5C542]">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-[#FAF7F0]">{pillar.title}</h2>
                <p className="text-xs sm:text-sm text-[#C4B89E] leading-relaxed">
                  {pillar.detail}
                </p>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
