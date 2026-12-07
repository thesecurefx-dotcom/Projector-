import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, BUSINESS_CONTACT } from '../data/contactInfo';
import type { OrderRecord } from '../types/store';
import {
  formatMoney,
  FREE_SHIPPING_THRESHOLD,
  validateCheckoutForm,
} from '../utils/cartLogic';
import type { PaymentGateway } from '../utils/paymentLogic';

interface GatewayAvailability {
  currency: string;
  gateways: {
    paystack: boolean;
    stripe: boolean;
    cod: boolean;
  };
}

export function CartPage() {
  const {
    cartItems,
    hydratedCart,
    cartTotals,
    promoCode,
    setPromoCode,
    updateQuantity,
    removeFromCart,
    clearCart,
    recordOrder,
  } = useStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [paymentGateway, setPaymentGateway] = useState<PaymentGateway>('paystack');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [gatewayConfig, setGatewayConfig] = useState<GatewayAvailability>({
    currency: 'USD',
    gateways: { paystack: false, stripe: false, cod: true },
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isVerifyingReturn, setIsVerifyingReturn] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [missingGatewayEnv, setMissingGatewayEnv] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/payments/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: GatewayAvailability | null) => {
        if (active && data?.gateways) {
          setGatewayConfig(data);
        }
      })
      .catch(() => {
        // Keep default fallback
      });
    return () => {
      active = false;
    };
  }, []);

  // Verify returning gateway redirects (Paystack callback or Stripe Checkout success)
  useEffect(() => {
    const gateway = searchParams.get('gateway');
    const reference = searchParams.get('reference');
    const sessionId = searchParams.get('session_id');
    const cancelled = searchParams.get('cancelled');

    if (cancelled === '1') {
      setPaymentError('Payment was cancelled at the gateway. Your cart items are still saved.');
      setSearchParams({}, { replace: true });
      return;
    }

    if (!gateway || !reference) return;

    let active = true;
    setIsVerifyingReturn(true);
    setPaymentError(null);

    const verifyUrl = `/api/payments/verify?gateway=${encodeURIComponent(gateway)}&reference=${encodeURIComponent(reference)}${
      sessionId ? `&session_id=${encodeURIComponent(sessionId)}` : ''
    }`;

    fetch(verifyUrl)
      .then(async (resp) => {
        const body = (await resp.json()) as { verified?: boolean; order?: OrderRecord; error?: string };
        if (!resp.ok || !body.verified || !body.order) {
          throw new Error(body.error || 'Could not verify payment status.');
        }
        return body.order;
      })
      .then((verifiedOrder) => {
        if (!active) return;
        recordOrder(verifiedOrder);
        clearCart();
        setConfirmedOrder(verifiedOrder);
        setSearchParams({}, { replace: true });
      })
      .catch((err: Error) => {
        if (!active) return;
        setPaymentError(err.message || 'Payment verification failed.');
      })
      .finally(() => {
        if (active) setIsVerifyingReturn(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams, setSearchParams, recordOrder, clearCart]);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoCode('');
      setPromoFeedback(null);
      return;
    }
    if (cleaned === 'ADM10' || cleaned === 'GOLD15') {
      setPromoCode(cleaned);
      setPromoFeedback(
        cleaned === 'ADM10'
          ? 'Promo ADM10 applied (10% discount).'
          : 'Promo GOLD15 applied (15% discount).'
      );
    } else {
      setPromoFeedback('Invalid code. Try ADM10 for 10% off.');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError(null);
    setMissingGatewayEnv(null);

    const check = validateCheckoutForm({ customerName, email, phone, address, city });
    if (!check.valid) {
      setFormErrors(check.errors as Record<string, string>);
      return;
    }

    setFormErrors({});
    setIsProcessing(true);

    try {
      const resp = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gateway: paymentGateway,
          items: cartItems,
          promoCode,
          customer: {
            customerName: customerName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
          },
        }),
      });

      const data = (await resp.json()) as {
        mode?: 'redirect' | 'confirmed';
        authorizationUrl?: string;
        order?: OrderRecord;
        requiresConfiguration?: boolean;
        envVar?: string;
        error?: string;
      };

      if (!resp.ok) {
        if (data.requiresConfiguration && data.envVar) {
          setMissingGatewayEnv(data.envVar);
        }
        setPaymentError(data.error || 'Unable to process payment request.');
        return;
      }

      if (data.mode === 'redirect' && data.authorizationUrl) {
        window.location.assign(data.authorizationUrl);
        return;
      }

      if (data.mode === 'confirmed' && data.order) {
        recordOrder(data.order);
        clearCart();
        setConfirmedOrder(data.order);
      }
    } catch {
      setPaymentError('Unable to reach the payment server. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const whatsappCheckoutMessage = hydratedCart.length
    ? `Hello ADM Communication, I want to place an order:\n${hydratedCart
        .map(
          (i) =>
            `- ${i.product.name} (${i.variant}) x${i.quantity} = $${formatMoney(i.lineTotal)}`
        )
        .join('\n')}\nTotal: $${formatMoney(cartTotals.total)}`
    : 'Hello ADM Communication, I need help with checkout.';

  if (isVerifyingReturn) {
    return (
      <div className="marble-backdrop">
        <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
          <Loader2 className="w-10 h-10 text-[#F5C542] animate-spin mx-auto" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-[#FAF7F0]">Verifying Payment with Gateway…</h1>
          <p className="text-sm text-[#C4B89E]">
            Confirming your transaction status with our payment provider.
          </p>
        </div>
      </div>
    );
  }

  if (confirmedOrder) {
    const orderWhatsAppText = `Hello ADM Communication, I just placed Order #${confirmedOrder.id} for $${formatMoney(
      confirmedOrder.total
    )}. Name: ${confirmedOrder.customerName}, Delivery: ${confirmedOrder.address}, ${confirmedOrder.city}.`;

    return (
      <div className="marble-backdrop">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="gold-card-frame rounded-2xl p-6 sm:p-10 space-y-6">
            <div className="flex items-center gap-3 text-emerald-400">
              <CheckCircle2 className="w-8 h-8 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider">
                  {confirmedOrder.status}
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FAF7F0]">
                  Order #{confirmedOrder.id}
                </h1>
              </div>
            </div>

            <p className="text-sm text-[#D3CBB8] leading-relaxed">
              Thank you, <strong className="text-[#FAF7F0]">{confirmedOrder.customerName}</strong>. Your order is confirmed for{' '}
              <strong className="text-[#FAF7F0]">
                {confirmedOrder.address}, {confirmedOrder.city}
              </strong>
              .
            </p>

            <div className="rounded-xl bg-[#090704] border border-white/10 p-4 divide-y divide-white/10">
              {confirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variant}`}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#FAF7F0] truncate">{item.name}</p>
                      <p className="text-xs text-[#9E937C]">
                        {item.variant} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold tabular-nums text-[#FAF7F0]">
                    ${formatMoney(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-base font-bold text-[#FAF7F0] pt-2 border-t border-white/10">
              <span>
                Total ({confirmedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Verified Online Payment'})
              </span>
              <span className="text-xl tabular-nums text-[#FFE078]">
                ${formatMoney(confirmedOrder.total)}
              </span>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={buildWhatsAppUrl(orderWhatsAppText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-[#051B0E]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send Receipt to WhatsApp ({BUSINESS_CONTACT.whatsappDisplay})</span>
              </a>
              <Link
                to="/account"
                className="px-6 py-3 rounded-full text-sm font-bold gold-gradient-btn"
              >
                View Order History
              </Link>
              <Link
                to="/search"
                className="px-6 py-3 rounded-full text-sm font-semibold border border-[#F5C542]/45 text-[#FAF7F0] hover:bg-[#F5C542]/10"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="marble-backdrop">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#F5C542] uppercase">
              Online Checkout
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FAF7F0] tracking-tight">
              Shopping{' '}
              <span className="font-serif italic gold-text-gradient">Cart</span>
            </h1>
          </div>

          <Link
            to="/search"
            className="text-sm font-semibold text-[#F5C542] hover:text-[#FFE078]"
          >
            + Add More Phones or Accessories
          </Link>
        </div>

        {hydratedCart.length === 0 ? (
          <div className="gold-card-frame rounded-2xl p-12 text-center space-y-5">
            <div className="mx-auto w-16 h-16 rounded-full bg-[#1B160D] border border-[#F5C542]/35 flex items-center justify-center text-[#F5C542]">
              <ShoppingBag className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-[#FAF7F0]">Your online cart is empty</h2>
              <p className="text-sm text-[#9E937C] max-w-md mx-auto">
                Explore smartphones, MagSafe cases, GaN chargers, and wireless audio on the search page to add items to your cart.
              </p>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-bold gold-gradient-btn"
            >
              <span>Search Phones &amp; Accessories</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-7 space-y-4">
              {hydratedCart.map((entry) => (
                <div
                  key={`${entry.product.id}-${entry.variant}`}
                  data-testid={`cart-item-${entry.product.id}`}
                  className="gold-card-frame rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center"
                >
                  <Link to={`/product/${entry.product.id}`} className="shrink-0">
                    <img
                      src={entry.product.image}
                      alt={entry.product.name}
                      referrerPolicy="no-referrer"
                      className="w-24 h-24 rounded-xl object-cover bg-[#090704]"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-xs text-[#9E937C]">
                      {entry.product.brand} · {entry.product.categoryLabel}
                    </p>
                    <Link
                      to={`/product/${entry.product.id}`}
                      className="text-base font-bold text-[#FAF7F0] hover:text-[#FFE078] block"
                    >
                      {entry.product.name}
                    </Link>
                    <p className="text-xs text-[#C4B89E]">Variant: {entry.variant}</p>
                    <p className="text-sm font-semibold text-[#FFE078] tabular-nums">
                      ${entry.product.price.toLocaleString()} each
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                    <div className="inline-flex items-center rounded-full border border-white/20 bg-[#090704]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(entry.product.id, entry.variant, entry.quantity - 1)
                        }
                        aria-label={`Decrease quantity for ${entry.product.name}`}
                        className="w-9 h-9 flex items-center justify-center text-[#EDE8DC] hover:text-[#F5C542]"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span
                        data-testid={`cart-qty-${entry.product.id}`}
                        className="w-8 text-center text-sm font-bold tabular-nums text-[#FAF7F0]"
                      >
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(entry.product.id, entry.variant, entry.quantity + 1)
                        }
                        aria-label={`Increase quantity for ${entry.product.name}`}
                        className="w-9 h-9 flex items-center justify-center text-[#EDE8DC] hover:text-[#F5C542]"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-base font-extrabold text-[#FAF7F0] tabular-nums">
                        ${entry.lineTotal.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(entry.product.id, entry.variant)}
                        aria-label={`Remove ${entry.product.name}`}
                        className="p-2 rounded-full text-[#9E937C] hover:text-rose-400 hover:bg-white/5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary + Checkout Form */}
            <div className="lg:col-span-5 space-y-6" id="checkout">
              <div className="gold-card-frame rounded-2xl p-6 space-y-5">
                <h2 className="text-xl font-bold text-[#FAF7F0]">Order Summary</h2>

                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <label htmlFor="promo-code-input" className="sr-only">
                    Promo code
                  </label>
                  <input
                    id="promo-code-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try ADM10)"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] placeholder:text-[#8E8470] focus:outline-none focus:border-[#F5C542]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl border border-[#F5C542]/50 text-xs font-bold uppercase text-[#FFE078] hover:bg-[#F5C542]/10"
                  >
                    Apply
                  </button>
                </form>

                {promoFeedback && (
                  <p className="text-xs text-[#FFE078]">{promoFeedback}</p>
                )}

                <div className="space-y-2 text-sm pt-2 border-t border-white/10">
                  <div className="flex justify-between text-[#C4B89E]">
                    <span>Items ({cartTotals.itemCount})</span>
                    <span className="tabular-nums text-[#FAF7F0]">
                      ${formatMoney(cartTotals.subtotal)}
                    </span>
                  </div>
                  {cartTotals.discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Promo Discount ({promoCode})</span>
                      <span className="tabular-nums">-${formatMoney(cartTotals.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#C4B89E]">
                    <span>Shipping (Free over ${FREE_SHIPPING_THRESHOLD})</span>
                    <span className="tabular-nums text-[#FAF7F0]">
                      {cartTotals.shipping === 0
                        ? 'FREE'
                        : `$${formatMoney(cartTotals.shipping)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-extrabold text-[#FAF7F0] pt-3 border-t border-white/10">
                    <span>Total</span>
                    <span data-testid="cart-total-amount" className="tabular-nums text-[#FFE078]">
                      ${formatMoney(cartTotals.total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Checkout Details & Real Payment Gateway Form */}
              <form
                onSubmit={handlePlaceOrder}
                noValidate
                className="gold-card-frame rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-[#FAF7F0]">Delivery &amp; Payment</h2>
                  <span className="inline-flex items-center gap-1 text-xs text-[#9E937C]">
                    <Lock className="w-3.5 h-3.5 text-[#F5C542]" aria-hidden="true" />
                    <span>Encrypted</span>
                  </span>
                </div>

                {paymentError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-500/10 border border-rose-500/35 p-3.5 text-xs text-rose-200 space-y-1.5"
                  >
                    <p className="flex items-center gap-2 font-semibold text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{paymentError}</span>
                    </p>
                    {missingGatewayEnv && (
                      <p className="text-[#D3CBB8]">
                        Add <code className="text-[#FFE078]">{missingGatewayEnv}</code> in AI Studio Secrets to enable live gateway redirect, or select Cash on Delivery / WhatsApp order below.
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label htmlFor="checkout-name" className="block text-xs text-[#C4B89E] mb-1">
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Chinedu Okafor"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
                  />
                  {formErrors.customerName && (
                    <p className="mt-1 text-xs text-rose-400">{formErrors.customerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="checkout-email" className="block text-xs text-[#C4B89E] mb-1">
                      Email Address
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="customer@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
                    />
                    {formErrors.email && (
                      <p className="mt-1 text-xs text-rose-400">{formErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs text-[#C4B89E] mb-1">
                      Phone Number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="09127991499"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
                    />
                    {formErrors.phone && (
                      <p className="mt-1 text-xs text-rose-400">{formErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="checkout-address" className="block text-xs text-[#C4B89E] mb-1">
                    Street Address
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Ozobuko off Abuloma Road"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
                  />
                  {formErrors.address && (
                    <p className="mt-1 text-xs text-rose-400">{formErrors.address}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-city" className="block text-xs text-[#C4B89E] mb-1">
                    City &amp; State
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Port Harcourt, Rivers"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
                  />
                  {formErrors.city && (
                    <p className="mt-1 text-xs text-rose-400">{formErrors.city}</p>
                  )}
                </div>

                <div className="space-y-2.5 pt-1">
                  <p className="text-xs font-semibold text-[#C4B89E]">Select Payment Gateway</p>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentGateway('paystack');
                        setPaymentError(null);
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                        paymentGateway === 'paystack'
                          ? 'border-[#F5C542] bg-[#F5C542]/15 text-[#FAF7F0]'
                          : 'border-white/15 bg-[#090704] text-[#C4B89E]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 font-semibold">
                        <CreditCard className="w-4 h-4 text-[#F5C542]" aria-hidden="true" />
                        <span>Paystack Gateway (Cards / Bank Transfer / USSD)</span>
                      </span>
                      <span className="text-[11px] text-[#FFE078]">
                        {gatewayConfig.gateways.paystack ? 'Live' : 'Key Required'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentGateway('stripe');
                        setPaymentError(null);
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                        paymentGateway === 'stripe'
                          ? 'border-[#F5C542] bg-[#F5C542]/15 text-[#FAF7F0]'
                          : 'border-white/15 bg-[#090704] text-[#C4B89E]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 font-semibold">
                        <CreditCard className="w-4 h-4 text-[#F5C542]" aria-hidden="true" />
                        <span>Stripe Checkout (International Cards)</span>
                      </span>
                      <span className="text-[11px] text-[#FFE078]">
                        {gatewayConfig.gateways.stripe ? 'Live' : 'Key Required'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPaymentGateway('cod');
                        setPaymentError(null);
                        setMissingGatewayEnv(null);
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                        paymentGateway === 'cod'
                          ? 'border-[#F5C542] bg-[#F5C542]/15 text-[#FAF7F0]'
                          : 'border-white/15 bg-[#090704] text-[#C4B89E]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 font-semibold">
                        <Truck className="w-4 h-4 text-[#F5C542]" aria-hidden="true" />
                        <span>Cash on Delivery (Port Harcourt &amp; Nationwide)</span>
                      </span>
                      <span className="text-[11px] text-emerald-400">Available</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 rounded-full text-sm font-extrabold uppercase gold-gradient-btn disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Connecting to Gateway…</span>
                    </>
                  ) : paymentGateway === 'cod' ? (
                    <span>Confirm Order · ${formatMoney(cartTotals.total)}</span>
                  ) : (
                    <span>
                      Pay ${formatMoney(cartTotals.total)} via{' '}
                      {paymentGateway === 'paystack' ? 'Paystack' : 'Stripe'}
                    </span>
                  )}
                </button>

                <a
                  href={buildWhatsAppUrl(whatsappCheckoutMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-full border border-emerald-500/45 bg-emerald-500/10 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Complete or Ask via WhatsApp ({BUSINESS_CONTACT.whatsappDisplay})</span>
                </a>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
