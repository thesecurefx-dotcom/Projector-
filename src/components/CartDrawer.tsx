import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatMoney, FREE_SHIPPING_THRESHOLD } from '../utils/cartLogic';

export function CartDrawer() {
  const {
    hydratedCart,
    cartTotals,
    isCartDrawerOpen,
    setCartDrawerOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();

  if (!isCartDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#0E0B07] border-l border-[#F5C542]/35 h-full flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F5C542]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#FAF7F0]">
              Your Cart ({cartTotals.itemCount})
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close shopping cart"
            className="p-2 rounded-full text-[#C4B89E] hover:text-[#FAF7F0] hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-6 py-3 bg-[#15110A] border-b border-white/10 text-xs text-[#C4B89E]">
          {cartTotals.amountToFreeShipping === 0 && cartTotals.itemCount > 0 ? (
            <span className="text-[#FFE078] font-medium">
              Unlocked complimentary express shipping on this order.
            </span>
          ) : (
            <span>
              Add{' '}
              <strong className="text-[#FAF7F0] tabular-nums">
                ${cartTotals.amountToFreeShipping.toFixed(2)}
              </strong>{' '}
              more for free express delivery (orders over ${FREE_SHIPPING_THRESHOLD}).
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {hydratedCart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#1B160D] border border-[#F5C542]/30 flex items-center justify-center text-[#F5C542]">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-semibold text-[#FAF7F0]">Your cart is empty</p>
                <p className="text-sm text-[#9E937C]">
                  Search phones, cases, chargers, and audio gear to add items.
                </p>
              </div>
              <Link
                to="/search"
                onClick={() => setCartDrawerOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold gold-gradient-btn"
              >
                <span>Browse Phones &amp; Accessories</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            hydratedCart.map((entry) => (
              <div
                key={`${entry.product.id}-${entry.variant}`}
                className="flex gap-3.5 p-3 rounded-xl bg-[#15110B] border border-white/10"
              >
                <img
                  src={entry.product.image}
                  alt={entry.product.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg object-cover shrink-0 bg-[#090704]"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/product/${entry.product.id}`}
                        onClick={() => setCartDrawerOpen(false)}
                        className="text-sm font-semibold text-[#FAF7F0] hover:text-[#F5C542] truncate block"
                      >
                        {entry.product.name}
                      </Link>
                      <p className="text-xs text-[#9E937C] truncate">{entry.variant}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(entry.product.id, entry.variant)}
                      aria-label={`Remove ${entry.product.name} from cart`}
                      className="p-1 text-[#9E937C] hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-2">
                    <div className="inline-flex items-center rounded-full border border-white/15 bg-black/40">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(entry.product.id, entry.variant, entry.quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${entry.product.name}`}
                        className="w-7 h-7 flex items-center justify-center text-[#EDE8DC] hover:text-[#F5C542]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums text-[#FAF7F0]">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(entry.product.id, entry.variant, entry.quantity + 1)
                        }
                        aria-label={`Increase quantity of ${entry.product.name}`}
                        className="w-7 h-7 flex items-center justify-center text-[#EDE8DC] hover:text-[#F5C542]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-[#FAF7F0] tabular-nums">
                      ${entry.lineTotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {hydratedCart.length > 0 && (
          <div className="p-6 border-t border-white/10 bg-[#0B0906] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#AFA590]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#FAF7F0]">
                  ${formatMoney(cartTotals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#AFA590]">
                <span>Express Shipping</span>
                <span className="tabular-nums text-[#FAF7F0]">
                  {cartTotals.shipping === 0 ? 'FREE' : `$${formatMoney(cartTotals.shipping)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#FAF7F0] pt-2 border-t border-white/10">
                <span>Estimated Total</span>
                <span className="tabular-nums text-[#FFE078]">
                  ${formatMoney(cartTotals.total)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="px-4 py-2.5 rounded-full border border-[#F5C542]/50 text-center text-sm font-semibold text-[#FAF7F0] hover:bg-[#F5C542]/10 transition-colors"
              >
                View Cart
              </Link>
              <Link
                to="/cart#checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="px-4 py-2.5 rounded-full text-center text-sm font-bold gold-gradient-btn"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
