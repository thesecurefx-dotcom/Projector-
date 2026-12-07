import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { SupportWidget } from './components/SupportWidget';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { CartPage } from './pages/CartPage';
import { ContactPage } from './pages/ContactPage';
import { DealsPage } from './pages/DealsPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SearchPage } from './pages/SearchPage';
import { ShopPage } from './pages/ShopPage';
import { WishlistPage } from './pages/WishlistPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AddToCartToast() {
  const { lastAddedNotice, setCartDrawerOpen } = useStore();
  if (!lastAddedNotice) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#15110A] border border-[#F5C542]/65 shadow-2xl text-sm text-[#FAF7F0]"
    >
      <CheckCircle2 className="w-4 h-4 text-[#F5C542] shrink-0" aria-hidden="true" />
      <span>{lastAddedNotice}</span>
      <button
        type="button"
        onClick={() => setCartDrawerOpen(true)}
        className="text-xs font-bold text-[#FFE078] underline underline-offset-2 ml-1"
      >
        View Cart
      </button>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-24 text-center space-y-5">
      <h1 className="text-4xl font-extrabold text-[#FAF7F0]">Page not found</h1>
      <p className="text-sm text-[#C4B89E]">
        The route you visited does not exist. Jump back to the storefront or search our catalog.
      </p>
      <div className="flex justify-center gap-3">
        <Link to="/" className="px-6 py-2.5 rounded-full text-sm font-bold gold-gradient-btn">
          Go Home
        </Link>
        <Link
          to="/search"
          className="px-6 py-2.5 rounded-full text-sm font-semibold border border-[#F5C542]/45 text-[#FAF7F0]"
        >
          Search Catalog
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/deals" element={<DealsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
          <CartDrawer />
          <AddToCartToast />
          <SupportWidget />
        </div>
      </BrowserRouter>
    </StoreProvider>
  );
}
