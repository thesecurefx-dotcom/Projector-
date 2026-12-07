import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl, BUSINESS_CONTACT } from '../data/contactInfo';
import { BrandMark } from './BrandMark';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#F5C542]/20 bg-[#070605]/95">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandMark compact />
            <p className="text-sm text-[#AFA590] leading-relaxed max-w-xs">
              Curated smartphones, acoustic gear, wearables, and precision mobile accessories backed by 24/7 specialist support.
            </p>
            <div className="pt-1 space-y-1.5 text-xs text-[#C4B89E]">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#F5C542] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{BUSINESS_CONTACT.address}</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#F5C542] shrink-0" aria-hidden="true" />
                <span>
                  {BUSINESS_CONTACT.callNumbers.map((n, idx) => (
                    <span key={n.display}>
                      <a href={`tel:${n.tel}`} className="hover:text-[#F5C542]">
                        {n.display}
                      </a>
                      {idx === 0 ? ' / ' : ''}
                    </span>
                  ))}
                </span>
              </p>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-semibold tabular-nums"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>WhatsApp: {BUSINESS_CONTACT.whatsappDisplay}</span>
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#FAF7F0] mb-3">Storefront</h3>
            <ul className="space-y-2 text-sm text-[#AFA590]">
              <li>
                <Link to="/search" className="hover:text-[#F5C542] transition-colors">
                  Search Phones &amp; Accessories
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-[#F5C542] transition-colors">
                  All Categories
                </Link>
              </li>
              <li>
                <Link to="/deals" className="hover:text-[#F5C542] transition-colors">
                  Featured Tech Deals
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#F5C542] transition-colors">
                  Shopping Cart &amp; Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#FAF7F0] mb-3">Categories</h3>
            <ul className="space-y-2 text-sm text-[#AFA590]">
              <li>
                <Link to="/search?category=smartphones" className="hover:text-[#F5C542] transition-colors">
                  Smartphones
                </Link>
              </li>
              <li>
                <Link to="/search?category=accessories" className="hover:text-[#F5C542] transition-colors">
                  Cases, Chargers &amp; Cables
                </Link>
              </li>
              <li>
                <Link to="/search?category=audio" className="hover:text-[#F5C542] transition-colors">
                  Audio &amp; Headphones
                </Link>
              </li>
              <li>
                <Link to="/search?category=wearables" className="hover:text-[#F5C542] transition-colors">
                  Smart Watches &amp; Wearables
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#FAF7F0] mb-3">Customer Care</h3>
            <ul className="space-y-2 text-sm text-[#AFA590]">
              <li>
                <Link to="/about" className="hover:text-[#F5C542] transition-colors">
                  About ADM Communication
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F5C542] transition-colors">
                  Contact &amp; Flagship Support
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#F5C542] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#F5C542] transition-colors">
                  Orders &amp; Warranty
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E8470]">
          <p>© {new Date().getFullYear()} ADM Communication. All rights reserved.</p>
          <p>Free express delivery on orders over $150 · 2-Year Hardware Warranty</p>
        </div>
      </div>
    </footer>
  );
}
