import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import { filterAndSortProducts, getUniqueBrands } from './catalogLogic';
import {
  addToCartItems,
  calculateCartTotals,
  updateCartItemQuantity,
  validateCheckoutForm,
} from './cartLogic';
import { computeAuthoritativeOrder, sanitizeOriginUrl } from './paymentLogic';

test('filterAndSortProducts finds smartphones and accessories by keyword', () => {
  const iphoneResults = filterAndSortProducts(PRODUCTS, {
    query: 'iphone',
    category: 'all',
    brand: 'all',
    maxPrice: null,
    onlyInStock: false,
    onlyDeals: false,
    sortBy: 'featured',
  });
  assert.ok(iphoneResults.some((p) => p.id === 'adm-iphone-15-pro-max'));

  const chargerResults = filterAndSortProducts(PRODUCTS, {
    query: 'charger',
    category: 'accessories',
    brand: 'all',
    maxPrice: 100,
    onlyInStock: true,
    onlyDeals: false,
    sortBy: 'price-asc',
  });
  assert.ok(chargerResults.length >= 1);
  assert.ok(chargerResults.every((p) => p.category === 'accessories' && p.price <= 100));
});

test('filterAndSortProducts sorts by price ascending and descending', () => {
  const asc = filterAndSortProducts(PRODUCTS, {
    query: '',
    category: 'all',
    brand: 'all',
    maxPrice: null,
    onlyInStock: false,
    onlyDeals: false,
    sortBy: 'price-asc',
  });
  for (let i = 1; i < asc.length; i++) {
    assert.ok(asc[i].price >= asc[i - 1].price);
  }

  const desc = filterAndSortProducts(PRODUCTS, {
    query: '',
    category: 'all',
    brand: 'all',
    maxPrice: null,
    onlyInStock: false,
    onlyDeals: false,
    sortBy: 'price-desc',
  });
  for (let i = 1; i < desc.length; i++) {
    assert.ok(desc[i].price <= desc[i - 1].price);
  }
});

test('getUniqueBrands returns sorted unique brand names', () => {
  const brands = getUniqueBrands(PRODUCTS);
  assert.ok(brands.includes('Apple'));
  assert.ok(brands.includes('Samsung'));
  assert.equal(new Set(brands).size, brands.length);
});

test('cart add, update quantity, and remove work cleanly', () => {
  let cart = addToCartItems([], 'adm-magsafe-3in1-dock', '10,000mAh Matte Black', 1);
  cart = addToCartItems(cart, 'adm-magsafe-3in1-dock', '10,000mAh Matte Black', 2);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 3);

  cart = updateCartItemQuantity(cart, 'adm-magsafe-3in1-dock', '10,000mAh Matte Black', 1);
  assert.equal(cart[0].quantity, 1);

  cart = updateCartItemQuantity(cart, 'adm-magsafe-3in1-dock', '10,000mAh Matte Black', 0);
  assert.equal(cart.length, 0);
});

test('calculateCartTotals handles shipping threshold and ADM10 promo code', () => {
  const smallCart = [{ productId: 'adm-aramid-armor-case', variant: 'iPhone 15 Pro Max', quantity: 1 }];
  const smallTotals = calculateCartTotals(smallCart, PRODUCTS);
  assert.equal(smallTotals.subtotal, 45);
  assert.equal(smallTotals.shipping, 12);
  assert.equal(smallTotals.total, 57);
  assert.equal(smallTotals.amountToFreeShipping, 105);

  const largeCart = [{ productId: 'adm-airpods-pro-2', variant: 'White (USB-C MagSafe)', quantity: 1 }];
  const promoTotals = calculateCartTotals(largeCart, PRODUCTS, 'ADM10');
  assert.equal(promoTotals.subtotal, 219);
  assert.equal(promoTotals.discount, 21.9);
  assert.equal(promoTotals.shipping, 0);
  assert.equal(promoTotals.total, 197.1);
});

test('validateCheckoutForm rejects invalid fields and accepts valid input', () => {
  const invalid = validateCheckoutForm({
    customerName: 'A',
    email: 'bad-email',
    phone: '12',
    address: '123',
    city: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.city);

  const valid = validateCheckoutForm({
    customerName: 'Jordan Mercer',
    email: 'jordan@example.com',
    phone: '+1 555 234 5678',
    address: '420 Goldcrest Avenue, Apt 4B',
    city: 'Austin, TX',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('computeAuthoritativeOrder computes totals server-side and rejects out-of-stock items', () => {
  const validOrder = computeAuthoritativeOrder(
    {
      gateway: 'paystack',
      items: [{ productId: 'adm-aramid-armor-case', variant: 'iPhone 15 Pro Max', quantity: 2 }],
      promoCode: 'ADM10',
      customer: {
        customerName: 'Chinedu Okafor',
        email: 'chinedu@example.com',
        phone: '09127991499',
        address: 'Ozobuko off Abuloma Road',
        city: 'Port Harcourt',
      },
    },
    PRODUCTS
  );
  assert.equal(validOrder.ok, true);
  if (validOrder.ok) {
    assert.equal(validOrder.summary.totals.subtotal, 90);
    assert.equal(validOrder.summary.totals.discount, 9);
    assert.equal(validOrder.summary.totals.shipping, 12);
    assert.equal(validOrder.summary.totals.total, 93);
  }

  const outOfStockOrder = computeAuthoritativeOrder(
    {
      gateway: 'stripe',
      items: [{ productId: 'adm-pods-studio-bundle', variant: 'For iPhone 15 Series', quantity: 1 }],
      customer: {
        customerName: 'Chinedu Okafor',
        email: 'chinedu@example.com',
        phone: '09127991499',
        address: 'Ozobuko off Abuloma Road',
        city: 'Port Harcourt',
      },
    },
    PRODUCTS
  );
  assert.equal(outOfStockOrder.ok, false);
});

test('sanitizeOriginUrl blocks non-http(s) schemes', () => {
  assert.equal(sanitizeOriginUrl('https://adm.example.com/cart'), 'https://adm.example.com');
  assert.equal(sanitizeOriginUrl('javascript:alert(1)'), 'http://localhost:3000');
});
