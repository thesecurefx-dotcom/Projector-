export type CategorySlug =
  | 'all'
  | 'smartphones'
  | 'accessories'
  | 'audio'
  | 'wearables'
  | 'gaming'
  | 'drones'
  | 'power';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Exclude<CategorySlug, 'all'>;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isDeal?: boolean;
  isBestSeller?: boolean;
  image: string;
  shortSpec: string;
  description: string;
  variants: string[];
  specs: Array<{ label: string; value: string }>;
  keywords: string[];
}

export interface CategoryTile {
  slug: Exclude<CategorySlug, 'all'>;
  title: string;
  subtitle: string;
  image: string;
  searchQuery?: string;
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: 'card' | 'cod';
  items: Array<{
    productId: string;
    name: string;
    variant: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: string;
}
