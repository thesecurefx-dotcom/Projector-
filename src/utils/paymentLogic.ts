import type { CartItem, Product } from '../types/store';
import {
  calculateCartTotals,
  type CartTotals,
  type CheckoutFormInput,
  validateCheckoutForm,
} from './cartLogic.ts';

export type PaymentGateway = 'paystack' | 'stripe' | 'cod';

export interface InitializePaymentPayload {
  gateway: PaymentGateway;
  items: CartItem[];
  promoCode?: string;
  customer: CheckoutFormInput;
}

export interface AuthoritativeLineItem {
  productId: string;
  name: string;
  variant: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export interface ComputedOrderSummary {
  items: AuthoritativeLineItem[];
  totals: CartTotals;
}

export function sanitizeOriginUrl(rawOrigin: string | undefined, fallback = 'http://localhost:3000'): string {
  if (!rawOrigin) return fallback;
  try {
    const parsed = new URL(rawOrigin);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return fallback;
    }
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return fallback;
  }
}

export function computeAuthoritativeOrder(
  payload: InitializePaymentPayload,
  products: Product[]
): { ok: true; summary: ComputedOrderSummary } | { ok: false; error: string } {
  if (
    payload.gateway !== 'paystack' &&
    payload.gateway !== 'stripe' &&
    payload.gateway !== 'cod'
  ) {
    return { ok: false, error: 'Unsupported payment gateway selected.' };
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return { ok: false, error: 'Your cart is empty.' };
  }

  const formCheck = validateCheckoutForm(payload.customer);
  if (!formCheck.valid) {
    const firstError = Object.values(formCheck.errors)[0] || 'Invalid checkout form fields.';
    return { ok: false, error: firstError };
  }

  const productMap = new Map(products.map((p) => [p.id, p]));
  const normalizedItems: CartItem[] = [];
  const lineItems: AuthoritativeLineItem[] = [];

  for (const rawItem of payload.items) {
    if (!rawItem || typeof rawItem.productId !== 'string') {
      return { ok: false, error: 'Invalid cart item payload.' };
    }
    const product = productMap.get(rawItem.productId);
    if (!product) {
      return { ok: false, error: `Unknown product: ${rawItem.productId}` };
    }
    if (!product.inStock) {
      return { ok: false, error: `${product.name} is currently out of stock.` };
    }

    const qty = Math.floor(Number(rawItem.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
      return { ok: false, error: `Invalid quantity for ${product.name}.` };
    }

    const variant =
      typeof rawItem.variant === 'string' && rawItem.variant.trim().length > 0
        ? rawItem.variant.trim().slice(0, 80)
        : product.variants[0] || 'Standard';

    normalizedItems.push({ productId: product.id, variant, quantity: qty });
    lineItems.push({
      productId: product.id,
      name: product.name,
      variant,
      unitPrice: product.price,
      quantity: qty,
      image: product.image,
    });
  }

  const totals = calculateCartTotals(normalizedItems, products, payload.promoCode || '');
  if (totals.total <= 0) {
    return { ok: false, error: 'Computed order total must be greater than zero.' };
  }

  return {
    ok: true,
    summary: {
      items: lineItems,
      totals,
    },
  };
}
