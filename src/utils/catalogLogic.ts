import type { CategorySlug, Product, SortOption } from '../types/store';

export interface ProductFilterOptions {
  query: string;
  category: CategorySlug;
  brand: string;
  maxPrice: number | null;
  onlyInStock: boolean;
  onlyDeals: boolean;
  sortBy: SortOption;
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions
): Product[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (options.category !== 'all' && product.category !== options.category) {
      return false;
    }

    if (options.brand !== 'all' && product.brand !== options.brand) {
      return false;
    }

    if (options.maxPrice !== null && product.price > options.maxPrice) {
      return false;
    }

    if (options.onlyInStock && !product.inStock) {
      return false;
    }

    if (options.onlyDeals && !product.isDeal) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const searchableText = [
        product.name,
        product.brand,
        product.categoryLabel,
        product.shortSpec,
        product.description,
        ...product.keywords,
      ]
        .join(' ')
        .toLowerCase();

      const terms = normalizedQuery.split(/\s+/).filter(Boolean);
      const matchesAllTerms = terms.every((term) => searchableText.includes(term));
      if (!matchesAllTerms) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  switch (options.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => {
        const scoreA = (a.isBestSeller ? 2 : 0) + (a.isDeal ? 1 : 0);
        const scoreB = (b.isBestSeller ? 2 : 0) + (b.isDeal ? 1 : 0);
        return scoreB - scoreA;
      });
      break;
  }

  return sorted;
}

export function getUniqueBrands(products: Product[]): string[] {
  return Array.from(new Set(products.map((p) => p.brand))).sort((a, b) =>
    a.localeCompare(b)
  );
}
