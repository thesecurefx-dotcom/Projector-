import { Link } from 'react-router-dom';
import { PackageCheck, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function AccountPage() {
  const { orders, cartTotals, wishlistIds } = useStore();

  return (
    <div className="marble-backdrop">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-[#F5C542] uppercase">
            Customer Hub
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FAF7F0] tracking-tight">
            Account &amp;{' '}
            <span className="font-serif italic gold-text-gradient">Orders</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="gold-card-frame rounded-2xl p-5 space-y-1">
            <p className="text-xs text-[#9E937C]">Placed Orders</p>
            <p className="text-2xl font-extrabold text-[#FAF7F0] tabular-nums">{orders.length}</p>
          </div>
          <div className="gold-card-frame rounded-2xl p-5 space-y-1">
            <p className="text-xs text-[#9E937C]">Active Cart Items</p>
            <p className="text-2xl font-extrabold text-[#FFE078] tabular-nums">
              {cartTotals.itemCount}
            </p>
          </div>
          <div className="gold-card-frame rounded-2xl p-5 space-y-1">
            <p className="text-xs text-[#9E937C]">Saved Wishlist</p>
            <p className="text-2xl font-extrabold text-[#FAF7F0] tabular-nums">
              {wishlistIds.length}
            </p>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#FAF7F0]">Order History</h2>

          {orders.length === 0 ? (
            <div className="gold-card-frame rounded-2xl p-10 text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-[#1B160D] border border-[#F5C542]/35 flex items-center justify-center text-[#F5C542]">
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-base font-semibold text-[#FAF7F0]">
                No completed orders on this browser yet
              </p>
              <p className="text-sm text-[#9E937C]">
                Add items to your cart and place an order to see live tracking receipts here.
              </p>
              <Link
                to="/search"
                className="inline-flex px-6 py-2.5 rounded-full text-sm font-bold gold-gradient-btn"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article key={order.id} className="gold-card-frame rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2.5">
                      <PackageCheck className="w-5 h-5 text-[#F5C542]" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-bold text-[#FAF7F0]">Order #{order.id}</p>
                        <p className="text-xs text-[#9E937C]">
                          {new Date(order.createdAt).toLocaleString()} · {order.status}
                        </p>
                      </div>
                    </div>
                    <span className="text-lg font-extrabold text-[#FFE078] tabular-nums">
                      ${order.total.toFixed(2)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#C4B89E]">
                    <div>
                      <span className="text-[#9E937C]">Recipient:</span> {order.customerName}
                    </div>
                    <div>
                      <span className="text-[#9E937C]">Destination:</span> {order.address},{' '}
                      {order.city}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    {order.items.map((item) => (
                      <div
                        key={`${item.productId}-${item.variant}`}
                        className="flex items-center gap-2.5 bg-[#090704] border border-white/10 rounded-xl px-3 py-2 text-xs"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-md object-cover"
                        />
                        <div>
                          <p className="font-semibold text-[#FAF7F0]">{item.name}</p>
                          <p className="text-[#9E937C]">
                            {item.variant} × {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="gold-card-frame rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#F5C542] shrink-0" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-[#FAF7F0]">ADM Hardware Protection</h3>
              <p className="text-xs text-[#C4B89E]">
                Every phone and accessory order includes 2-year hardware defect coverage and 30-day returns.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="text-xs font-bold text-[#F5C542] hover:text-[#FFE078] whitespace-nowrap"
          >
            Contact Warranty Desk →
          </Link>
        </section>
      </div>
    </div>
  );
}
