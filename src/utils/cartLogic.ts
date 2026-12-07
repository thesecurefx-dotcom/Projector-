import type { CartItem, Product } from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 150;
export const FLAT_SHIPPING_FEE = 12;

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  amountToFreeShipping: number;
}

export interface CheckoutFormInput {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormInput, string>>;
}

export function addToCartItems(
  items: CartItem[],
  productId: string,
  variant: string,
  quantity = 1
): CartItem[] {
  const safeQty = Math.max(1, Math.floor(quantity));
  const existingIndex = items.findIndex(
    (item) => item.productId === productId && item.variant === variant
  );

  if (existingIndex === -1) {
    return [...items, { productId, variant, quantity: safeQty }];
  }

  return items.map((item, idx) =>
    idx === existingIndex ? { ...item, quantity: item.quantity + safeQty } : item
  );
}

export function updateCartItemQuantity(
  items: CartItem[],
  productId: string,
  variant: string,
  nextQuantity: number
): CartItem[] {
  if (nextQuantity <= 0) {
    return items.filter(
      (item) => !(item.productId === productId && item.variant === variant)
    );
  }

  return items.map((item) =>
    item.productId === productId && item.variant === variant
      ? { ...item, quantity: Math.floor(nextQuantity) }
      : item
  );
}

export function calculateCartTotals(
  items: CartItem[],
  products: Product[],
  promoCode = ''
): CartTotals {
  const productMap = new Map(products.map((p) => [p.id, p]));

  let itemCount = 0;
  let subtotal = 0;

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product || item.quantity <= 0) continue;
    itemCount += item.quantity;
    subtotal += product.price * item.quantity;
  }

  const normalizedPromo = promoCode.trim().toUpperCase();
  const discountRate =
    normalizedPromo === 'ADM10' ? 0.1 : normalizedPromo === 'GOLD15' ? 0.15 : 0;
  const discount = Math.round(subtotal * discountRate * 100) / 100;
  const discountedSubtotal = Math.max(0, subtotal - discount);

  const shipping =
    itemCount === 0
      ? 0
      : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : FLAT_SHIPPING_FEE;

  const total = Math.round((discountedSubtotal + shipping) * 100) / 100;
  const amountToFreeShipping =
    itemCount === 0
      ? FREE_SHIPPING_THRESHOLD
      : Math.max(0, Math.round((FREE_SHIPPING_THRESHOLD - discountedSubtotal) * 100) / 100);

  return {
    itemCount,
    subtotal: Math.round(subtotal * 100) / 100,
    discount,
    shipping,
    total,
    amountToFreeShipping,
  };
}

export function validateCheckoutForm(input: CheckoutFormInput): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutFormInput, string>> = {};

  if (input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.phone.replace(/\D/g, '').length < 7) {
    errors.phone = 'Please enter a valid contact phone number.';
  }

  if (input.address.trim().length < 5) {
    errors.address = 'Please enter your street delivery address.';
  }

  if (input.city.trim().length < 2) {
    errors.city = 'Please enter your city or postal region.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatMoney(amount: number): string {
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
