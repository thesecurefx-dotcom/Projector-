import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SEARCH_CATEGORIES } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { CategorySlug, SortOption } from '../types/store';
import { filterAndSortProducts, getUniqueBrands } from '../utils/catalogLogic';

const QUICK_SEARCH_TERMS = [
  'iPhone',
  'Samsung',
  'AirPods',
  'MagSafe',
  'Case',
  'Charger',
  'Watch',
  'Power Bank',
];

export function SearchPage() {
  const { products, cartTotals, setCartDrawerOpen } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const rawCategory = (searchParams.get('category') || 'all') as CategorySlug;
  const validCategory = SEARCH_CATEGORIES.some((c) => c.slug === rawCategory)
    ? rawCategory
    : 'all';

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<CategorySlug>(validCategory);
  const [brand, setBrand] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<string>('all');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const brands = useMemo(() => getUniqueBrands(products), [products]);

  const syncUrlParams = (nextQuery: string, nextCategory: CategorySlug) => {
    const next = new URLSearchParams();
    if (nextQuery.trim()) next.set('q', nextQuery.trim());
    if (nextCategory !== 'all') next.set('category', nextCategory);
    setSearchParams(next, { replace: true });
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    syncUrlParams(value, category);
  };

  const handleCategoryChange = (nextCategory: CategorySlug) => {
    setCategory(nextCategory);
    syncUrlParams(query, nextCategory);
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setBrand('all');
    setMaxPrice('all');
    setOnlyInStock(false);
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        query,
        category,
        brand,
        maxPrice: maxPrice === 'all' ? null : Number(maxPrice),
        onlyInStock,
        onlyDeals: false,
        sortBy,
      }),
    [products, query, category, brand, maxPrice, onlyInStock, sortBy]
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    category !== 'all' ||
    brand !== 'all' ||
    maxPrice !== 'all' ||
    onlyInStock;

  return (
    <div className="marble-backdrop">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Search Page Header */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.18em] text-[#F5C542] uppercase">
              Search Catalog
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FAF7F0] tracking-tight [text-wrap:balance]">
              Search Phones &amp;{' '}
              <span className="font-serif italic gold-text-gradient">Accessories</span>
            </h1>
            <p className="text-sm sm:text-base text-[#C4B89E] max-w-2xl">
              Browse verified smartphones, MagSafe cases, GaN chargers, wireless audio, wearables, and power gear ready for immediate online cart checkout.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="self-start lg:self-auto inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-[#F5C542]/50 bg-[#15110B] text-sm font-semibold text-[#FAF7F0] hover:border-[#F5C542] transition-colors shrink-0"
          >
            <ShoppingBag className="w-4 h-4 text-[#F5C542]" aria-hidden="true" />
            <span>Cart ({cartTotals.itemCount})</span>
            {cartTotals.subtotal > 0 && (
              <span className="text-[#FFE078] tabular-nums">
                · ${cartTotals.subtotal.toFixed(0)}
              </span>
            )}
          </button>
        </section>

        {/* Search Input & Filters Card */}
        <section className="gold-card-frame rounded-2xl p-4 sm:p-6 space-y-5">
          <div className="relative">
            <label htmlFor="catalog-search-input" className="sr-only">
              Search phones and accessories by keyword, brand, or model
            </label>
            <Search
              className="w-5 h-5 text-[#F5C542] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="catalog-search-input"
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search iPhone, Galaxy, AirPods, MagSafe case, 65W charger, smartwatch..."
              className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-[#090704] border border-[#F5C542]/35 text-sm sm:text-base text-[#FAF7F0] placeholder:text-[#8E8470] focus:outline-none focus:border-[#F5C542] focus:ring-2 focus:ring-[#F5C542]/25"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange('')}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#9E937C] hover:text-[#FAF7F0] hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Keyword Shortcuts */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#9E937C] mr-1">Popular searches:</span>
            {QUICK_SEARCH_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleQueryChange(term)}
                className={`px-3 py-1 rounded-md border transition-colors ${
                  query.toLowerCase() === term.toLowerCase()
                    ? 'border-[#F5C542] bg-[#F5C542]/15 text-[#FFE078] font-semibold'
                    : 'border-white/10 bg-white/5 text-[#D3CBB8] hover:border-[#F5C542]/45 hover:text-[#FAF7F0]'
                }`}
              >
                {term}
              </button>
            ))}
          </div>

          {/* Category Filter Tabs */}
          <div className="pt-1">
            <p className="text-xs font-semibold text-[#AFA590] mb-2.5 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#F5C542]" aria-hidden="true" />
              <span>Filter by Category</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {SEARCH_CATEGORIES.map((item) => {
                const active = category === item.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => handleCategoryChange(item.slug)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542] ${
                      active
                        ? 'gold-gradient-btn text-[#140F05]'
                        : 'bg-[#0B0906] border border-white/12 text-[#D3CBB8] hover:border-[#F5C542]/45 hover:text-[#FAF7F0]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Filter Controls */}
          <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div>
              <label htmlFor="filter-brand" className="block text-xs text-[#9E937C] mb-1">
                Brand
              </label>
              <select
                id="filter-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
              >
                <option value="all">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-price" className="block text-xs text-[#9E937C] mb-1">
                Price Ceiling
              </label>
              <select
                id="filter-price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
              >
                <option value="all">Any Price</option>
                <option value="100">Under $100</option>
                <option value="300">Under $300</option>
                <option value="700">Under $700</option>
                <option value="1200">Under $1,200</option>
              </select>
            </div>

            <div>
              <label htmlFor="sort-products" className="block text-xs text-[#9E937C] mb-1">
                Sort Results
              </label>
              <select
                id="sort-products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090704] border border-white/15 text-sm text-[#FAF7F0] focus:outline-none focus:border-[#F5C542]"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 py-2">
              <label className="inline-flex items-center gap-2 text-sm text-[#EDE8DC] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#F5C542]"
                />
                <span>In stock only</span>
              </label>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C542] hover:text-[#FFE078]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Results Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#C4B89E]">
          <p data-testid="search-results-count" className="tabular-nums">
            Showing <strong className="text-[#FAF7F0]">{filteredProducts.length}</strong>{' '}
            {filteredProducts.length === 1 ? 'item' : 'items'}
            {query.trim() ? (
              <>
                {' '}
                for <strong className="text-[#FFE078]">“{query.trim()}”</strong>
              </>
            ) : null}
          </p>

          <Link
            to="/cart"
            className="text-xs sm:text-sm font-semibold text-[#F5C542] hover:text-[#FFE078] underline underline-offset-4"
          >
            Go to Online Cart &amp; Checkout →
          </Link>
        </div>

        {/* Product Results Grid */}
        {filteredProducts.length === 0 ? (
          <div className="gold-card-frame rounded-2xl p-12 text-center space-y-4">
            <p className="text-xl font-bold text-[#FAF7F0]">
              No matching phones or accessories found
            </p>
            <p className="text-sm text-[#9E937C] max-w-md mx-auto">
              Try broadening your search keyword or resetting the active category and price filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-2.5 rounded-full text-sm font-bold gold-gradient-btn"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
