import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';
import type { CartItem, OrderRecord, Product } from '../types/store';
import {
  addToCartItems,
  calculateCartTotals,
  type CartTotals,
  updateCartItemQuantity,
} from '../utils/cartLogic';

const CART_STORAGE_KEY = 'adm_comm_cart_v1';
const WISHLIST_STORAGE_KEY = 'adm_comm_wishlist_v1';
const ORDERS_STORAGE_KEY = 'adm_comm_orders_v1';
const PROMO_STORAGE_KEY = 'adm_comm_promo_v1';

export interface HydratedCartItem {
  product: Product;
  variant: string;
  quantity: number;
  lineTotal: number;
}

interface StoreContextValue {
  products: Product[];
  cartItems: CartItem[];
  hydratedCart: HydratedCartItem[];
  cartTotals: CartTotals;
  promoCode: string;
  setPromoCode: (code: string) => void;
  wishlistIds: string[];
  orders: OrderRecord[];
  isCartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  lastAddedNotice: string | null;
  addToCart: (productId: string, variant?: string, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (productId: string, variant: string, quantity: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  recordOrder: (order: OrderRecord) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readJson<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readJson<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readJson<OrderRecord[]>(ORDERS_STORAGE_KEY, [])
  );
  const [promoCode, setPromoCode] = useState<string>(() =>
    readJson<string>(PROMO_STORAGE_KEY, '')
  );
  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [lastAddedNotice, setLastAddedNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(promoCode));
    } catch {
      // Ignore storage quota errors
    }
  }, [promoCode]);

  const productMap = useMemo(() => new Map(PRODUCTS.map((p) => [p.id, p])), []);

  const hydratedCart = useMemo<HydratedCartItem[]>(() => {
    const rows: HydratedCartItem[] = [];
    for (const item of cartItems) {
      const product = productMap.get(item.productId);
      if (!product) continue;
      rows.push({
        product,
        variant: item.variant,
        quantity: item.quantity,
        lineTotal: product.price * item.quantity,
      });
    }
    return rows;
  }, [cartItems, productMap]);

  const cartTotals = useMemo(
    () => calculateCartTotals(cartItems, PRODUCTS, promoCode),
    [cartItems, promoCode]
  );

  const addToCart = (
    productId: string,
    variant?: string,
    quantity = 1,
    openDrawer = false
  ) => {
    const product = productMap.get(productId);
    if (!product || !product.inStock) return;
    const chosenVariant = variant || product.variants[0] || 'Standard';
    setCartItems((prev) => addToCartItems(prev, productId, chosenVariant, quantity));
    setLastAddedNotice(`Added ${product.name} to cart`);
    if (openDrawer) {
      setCartDrawerOpen(true);
    }
  };

  useEffect(() => {
    if (!lastAddedNotice) return;
    const timer = window.setTimeout(() => setLastAddedNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [lastAddedNotice]);

  const updateQuantity = (productId: string, variant: string, quantity: number) => {
    setCartItems((prev) => updateCartItemQuantity(prev, productId, variant, quantity));
  };

  const removeFromCart = (productId: string, variant: string) => {
    setCartItems((prev) => updateCartItemQuantity(prev, productId, variant, 0));
  };

  const clearCart = () => {
    setCartItems([]);
    setPromoCode('');
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const isWishlisted = (productId: string) => wishlistIds.includes(productId);

  const recordOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
  };

  return (
    <StoreContext.Provider
      value={{
        products: PRODUCTS,
        cartItems,
        hydratedCart,
        cartTotals,
        promoCode,
        setPromoCode,
        wishlistIds,
        orders,
        isCartDrawerOpen,
        setCartDrawerOpen,
        lastAddedNotice,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        recordOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
