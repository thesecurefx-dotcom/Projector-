import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { buildWhatsAppUrl, BUSINESS_CONTACT } from '../data/contactInfo';
import { useStore } from '../context/StoreContext';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, addToCart, toggleWishlist, isWishlisted } = useStore();

  const product = products.find((p) => p.id === id);
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product?.variants[0] || ''
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
        <h1 className="text-3xl font-extrabold text-[#FAF7F0]">Product not found</h1>
        <p className="text-sm text-[#C4B89E]">
          This item may have been moved or is no longer listed.
        </p>
        <Link
          to="/search"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold gold-gradient-btn"
        >
          Search Phones &amp; Accessories
        </Link>
      </div>
    );
  }

  const activeVariant = product.variants.includes(selectedVariant)
    ? selectedVariant
    : product.variants[0];
  const wishlisted = isWishlisted(product.id);
  const related = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.category === 'accessories'))
    .slice(0, 4);

  const handleAdd = () => {
    addToCart(product.id, activeVariant, quantity, false);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleBuyNow = () => {
    addToCart(product.id, activeVariant, quantity, false);
    navigate('/cart');
  };

  return (
    <div className="marble-backdrop">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        <div>
          <Link
            to="/search"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#C4B89E] hover:text-[#F5C542] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Search Catalog</span>
          </Link>
        </div>

        {/* Contiguous Purchase Module */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 gold-card-frame rounded-2xl p-6 sm:p-8 flex items-center justify-center bg-[#0D0A06]">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full max-h-[420px] object-contain rounded-xl"
            />
          </div>

          <div className="lg:col-span-6 gold-card-frame rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 text-xs text-[#AFA590]">
                <span>
                  {product.brand} · {product.categoryLabel}
                </span>
                <span className="inline-flex items-center gap-1 text-[#F5C542] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  {product.rating.toFixed(1)} ({product.reviewCount} reviews)
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FAF7F0] leading-tight">
                {product.name}
              </h1>

              <p className="text-sm text-[#D3CBB8] leading-relaxed">{product.description}</p>
            </div>

            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-extrabold text-[#FFE078]">
                ${product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-base text-[#8E8470] line-through">
                  ${product.originalPrice.toLocaleString()}
                </span>
              )}
              <span
                className={`ml-auto text-xs font-semibold ${
                  product.inStock ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {product.inStock ? 'In Stock · Ready to Ship' : 'Currently Out of Stock'}
              </span>
            </div>

            {/* Variant Selection */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#C4B89E]">
                Edition / Variant: <strong className="text-[#FAF7F0]">{activeVariant}</strong>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                      activeVariant === variant
                        ? 'gold-gradient-btn text-[#140F05]'
                        : 'bg-[#090704] border border-white/15 text-[#D3CBB8] hover:border-[#F5C542]/50'
                    }`}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Action Buttons */}
            <div className="pt-2 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-white/20 bg-[#090704] h-11 px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 flex items-center justify-center text-[#EDE8DC] hover:text-[#F5C542]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold tabular-nums text-[#FAF7F0]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-9 h-9 flex items-center justify-center text-[#EDE8DC] hover:text-[#F5C542]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAdd}
                  className="flex-1 min-w-[160px] h-11 px-6 rounded-full text-sm font-extrabold inline-flex items-center justify-center gap-2 gold-gradient-btn disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${
                    wishlisted
                      ? 'bg-[#F5C542] border-[#F5C542] text-[#140F05]'
                      : 'border-white/20 text-[#FAF7F0] hover:border-[#F5C542]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              {product.inStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full h-11 rounded-full border border-[#F5C542]/50 text-sm font-semibold text-[#FFE078] hover:bg-[#F5C542]/10 transition-colors"
                >
                  Buy Now &amp; Proceed to Checkout
                </button>
              )}

              <a
                href={buildWhatsAppUrl(
                  `Hello ADM Communication, I want to ask about ${product.name} (${activeVariant}) listed at $${product.price}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 rounded-full border border-emerald-500/45 bg-emerald-500/10 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Order or Ask on WhatsApp ({BUSINESS_CONTACT.whatsappDisplay})</span>
              </a>
            </div>

            {/* Specs Table */}
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <h2 className="text-sm font-bold text-[#FAF7F0]">Technical Specifications</h2>
              <dl className="divide-y divide-white/10 text-xs sm:text-sm">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="py-2 flex justify-between gap-4">
                    <dt className="text-[#9E937C]">{spec.label}</dt>
                    <dd className="text-[#FAF7F0] font-medium text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-3 text-xs text-[#C4B89E]">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#F5C542] shrink-0" aria-hidden="true" />
                <span>Free delivery over $150</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#F5C542] shrink-0" aria-hidden="true" />
                <span>2-Year ADM Hardware Warranty</span>
              </div>
            </div>
          </div>
        </section>

        {/* Related Phones & Accessories */}
        {related.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#FAF7F0]">
              Pair With Compatible Accessories &amp; Gear
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
