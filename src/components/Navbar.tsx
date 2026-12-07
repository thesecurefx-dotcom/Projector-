import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Home, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandMark } from './BrandMark';

const NAV_ITEMS = [
  { to: '/', label: 'Home', hasHomeIcon: true },
  { to: '/shop', label: 'Shop' },
  { to: '/search', label: 'Search' },
  { to: '/deals', label: 'Deals' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { cartTotals, wishlistIds, setCartDrawerOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="relative z-40 w-full">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-4 pb-3">
        {/* Desktop Header matching photo: Centered BrandMark above glowing capsule nav + right utility icons */}
        <div className="hidden md:flex flex-col items-center gap-3.5">
          <Link
            to="/"
            aria-label="ADM Communication Home"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] rounded-lg px-2 py-1"
          >
            <BrandMark />
          </Link>

          <div className="w-full flex items-center justify-center gap-6 lg:gap-8">
            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-1 rounded-full bg-[#110E09]/95 border border-[#F5C542]/55 px-2 py-1.5 shadow-[0_0_24px_rgba(245,197,66,0.16)] backdrop-blur-md"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-4 lg:px-5 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] ${
                      isActive
                        ? 'gold-gradient-btn text-[#140F05]'
                        : 'text-[#EDE8DC] hover:text-[#FFE078] hover:bg-white/5'
                    }`
                  }
                >
                  {item.hasHomeIcon && <Home className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-3.5 shrink-0">
              <Link
                to="/search"
                aria-label="Search phones and accessories"
                className={`p-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] ${
                  location.pathname === '/search'
                    ? 'text-[#F5C542] bg-[#F5C542]/10'
                    : 'text-[#EDE8DC] hover:text-[#F5C542]'
                }`}
              >
                <Search className="w-5 h-5" />
              </Link>

              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                aria-label={`Open shopping cart, ${cartTotals.itemCount} items`}
                data-testid="header-cart-button"
                className="relative p-2 rounded-full text-[#EDE8DC] hover:text-[#F5C542] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542]"
              >
                <ShoppingBag className="w-5 h-5" />
                <span
                  data-testid="cart-count-badge"
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5C542] text-[#140F05] text-[11px] font-bold flex items-center justify-center tabular-nums"
                >
                  {cartTotals.itemCount}
                </span>
              </button>

              <Link
                to="/wishlist"
                aria-label={`Wishlist, ${wishlistIds.length} saved items`}
                className="relative p-2 rounded-full text-[#EDE8DC] hover:text-[#F5C542] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542]"
              >
                <Heart className="w-5 h-5" />
                {wishlistIds.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D4961F] text-[#140F05] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              <Link
                to="/account"
                aria-label="Customer account and orders"
                className="p-2 rounded-full text-[#EDE8DC] hover:text-[#F5C542] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542]"
              >
                <User className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Header: compact 1-row bar with logo, search, cart, and menu button */}
        <div className="flex md:hidden items-center justify-between gap-3">
          <Link to="/" aria-label="ADM Communication Home" onClick={() => setMobileMenuOpen(false)}>
            <BrandMark compact />
          </Link>

          <div className="flex items-center gap-1.5">
            <Link
              to="/search"
              aria-label="Search phones and accessories"
              className="p-2.5 rounded-full text-[#EDE8DC] hover:text-[#F5C542] min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              <Search className="w-5 h-5" />
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Open shopping cart, ${cartTotals.itemCount} items`}
              className="relative p-2.5 rounded-full text-[#EDE8DC] hover:text-[#F5C542] min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5C542] text-[#140F05] text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartTotals.itemCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="p-2.5 rounded-full border border-[#F5C542]/40 bg-[#14100A] text-[#FAF7F0] min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden mt-3 rounded-2xl bg-[#120F0A]/98 border border-[#F5C542]/40 p-3 shadow-2xl space-y-1"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'gold-gradient-btn text-[#140F05]'
                      : 'text-[#EDE8DC] hover:bg-white/5'
                  }`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
            <div className="pt-2 mt-2 border-t border-white/10 grid grid-cols-3 gap-2">
              <Link
                to="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-medium text-center bg-white/5 text-[#EDE8DC]"
              >
                Cart ({cartTotals.itemCount})
              </Link>
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-medium text-center bg-white/5 text-[#EDE8DC]"
              >
                Wishlist ({wishlistIds.length})
              </Link>
              <Link
                to="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-xs font-medium text-center bg-white/5 text-[#EDE8DC]"
              >
                Account
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
