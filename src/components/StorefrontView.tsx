import {
  Coffee,
  Cookie,
  CupSoda,
  Gift,
  Leaf,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { formatBDT } from '../lib/storeLogic';
import {
  HAMPER_CATEGORIES,
  type CategoryFilter,
  type Product,
  type StoreSettings,
} from '../types';
import { HamperImage } from './HamperImage';

interface StorefrontViewProps {
  products: Product[];
  allProductsCount: number;
  selectedCategory: CategoryFilter;
  searchQuery: string;
  settings?: StoreSettings;
  onCategoryChange: (cat: CategoryFilter) => void;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  loading: boolean;
}

const CATEGORY_ICONS: Record<CategoryFilter, typeof Leaf> = {
  'All Hampers': Sparkles,
  'Tea & Coffee': Coffee,
  'Cookies & Sweets': Cookie,
  'Honey & Mugs': CupSoda,
  'Gift Boxes': Gift,
};

export function StorefrontView({
  products,
  allProductsCount,
  selectedCategory,
  searchQuery,
  settings,
  onCategoryChange,
  onSearchChange,
  onSelectProduct,
  onAddToCart,
  loading,
}: StorefrontViewProps) {
  const insideFee = settings?.deliveryInsideKhulna ?? 60;
  const outsideFee = settings?.deliveryOutsideKhulna ?? 120;
  const heroProduct =
    products.find((p) => p.featured) ??
    products[0] ??
    null;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-8 space-y-10">
      {/* Search Bar matching the reference pill search bar */}
      <section aria-label="Search hampers">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="relative max-w-2xl mx-auto"
        >
          <label htmlFor="store-search" className="sr-only">
            Search hampers, tea, coffee, or sweets
          </label>
          <Search
            className="w-4 h-4 text-[#A3B1A4] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            id="store-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search cha, coffee, honey, cookies..."
            className="w-full h-12 pl-11 pr-11 rounded-full glass-panel text-sm text-[#F2F5EE] placeholder-[#A3B1A4] focus:outline-none focus:border-[#C4D1B8]/60 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#A3B1A4] hover:text-[#F2F5EE] hover:bg-white/[0.08] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
      </section>

      {/* Hero Banner */}
      <section
        aria-label="Featured Gift Hampers"
        className="glass-panel rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
      >
        <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center gap-5">
          <p className="text-xs uppercase tracking-[0.16em] text-[#C4D1B8]">
            {settings?.location || 'Khulna, Bangladesh'} · Handcrafted Gift Atelier
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold leading-[1.15] text-[#F2F5EE]"
            style={{ textWrap: 'balance' }}
          >
            {settings?.heroHeadline || 'Handcrafted Cha, Coffee & Sweet Hampers'}
          </h1>
          <p className="text-sm sm:text-base text-[#A3B1A4] leading-relaxed max-w-xl">
            {settings?.heroSubtext ||
              'Curated keepsake boxes blending single-origin Sylhet tea, dark Arabica coffee, raw Sundarban wildflower honey, ceramic mugs, and freshly baked cookies.'}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href="#hampers"
              className="sage-btn inline-flex items-center justify-center px-7 py-3 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F5EE]"
            >
              Shop Hampers
            </a>
            {heroProduct && (
              <button
                type="button"
                onClick={() => onSelectProduct(heroProduct)}
                className="inline-flex items-center justify-center px-5 py-3 rounded-full border border-white/[0.14] text-sm font-medium text-[#F2F5EE] hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Featured Box
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] lg:min-h-full bg-[#101D14]">
          <HamperImage
            src={
              heroProduct?.imageUrl ||
              '/src/assets/images/hamper_royal_cha_cookies_1797535284007.jpg'
            }
            alt={heroProduct?.name || "Rabbi's Garden Signature Gift Hamper"}
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#132218]/65 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#16271C]/50 lg:via-transparent lg:to-transparent pointer-events-none"
          />
        </div>
      </section>

      {/* Category Filter Tiles matching the reference icon selector row */}
      <section aria-label="Filter hampers by category" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F2F5EE]">
            Browse Collections
          </h2>
          <span className="text-xs text-[#A3B1A4] tabular-nums">
            {products.length} of {allProductsCount} hampers
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Hamper categories"
          className="grid grid-cols-2 sm:grid-cols-5 gap-3"
        >
          {HAMPER_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category];
            const isActive = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(category)}
                className={`group flex flex-col items-center justify-center gap-2.5 px-3 py-4 rounded-2xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4D1B8] ${
                  isActive
                    ? 'bg-[#C4D1B8]/18 border-[#C4D1B8]/60 text-[#F2F5EE]'
                    : 'bg-white/[0.05] border-white/[0.11] text-[#A3B1A4] hover:bg-white/[0.09] hover:text-[#F2F5EE]'
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    isActive
                      ? 'bg-[#C4D1B8] text-[#132218]'
                      : 'bg-white/[0.06] text-[#C4D1B8] group-hover:bg-white/[0.10]'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={1.65} />
                </span>
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">
                  {category}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Product Grid */}
      <section id="hampers" aria-label="Gift Hampers Catalog" className="space-y-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2F5EE]">
            {selectedCategory === 'All Hampers'
              ? 'Signature Hampers'
              : selectedCategory}
          </h2>
          {(selectedCategory !== 'All Hampers' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                onCategoryChange('All Hampers');
                onSearchChange('');
              }}
              className="text-xs font-medium text-[#C4D1B8] hover:text-[#F2F5EE] underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Reset filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="glass-panel rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-white/[0.05]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-white/[0.08] rounded" />
                  <div className="h-5 w-44 bg-white/[0.10] rounded" />
                  <div className="h-4 w-20 bg-white/[0.08] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/[0.12] flex items-center justify-center mx-auto text-[#C4D1B8]">
              <Coffee className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-xl text-[#F2F5EE]">
                No hampers matched your search
              </h3>
              <p className="text-sm text-[#A3B1A4]">
                Try clearing your search term or browsing all curated hampers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('All Hampers');
                onSearchChange('');
              }}
              className="sage-btn inline-flex items-center px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            >
              Show All Hampers
            </button>
          </div>
        ) : (
          <div
            data-testid="product-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {products.map((product) => (
              <article
                key={product.id}
                className="glass-panel glass-panel-hover rounded-2xl overflow-hidden flex flex-col"
              >
                <a
                  href={`/products/${product.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectProduct(product);
                  }}
                  className="block aspect-[4/3] bg-[#101D14] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4D1B8]"
                >
                  <HamperImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                </a>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#A3B1A4]">
                      {product.category}
                      <span aria-hidden="true"> · </span>
                      <span>{product.whatsInside.length} items</span>
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#F2F5EE] leading-snug">
                      <a
                        href={`/products/${product.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectProduct(product);
                        }}
                        className="hover:text-[#D5E0CB] transition-colors"
                      >
                        {product.name}
                      </a>
                    </h3>
                    <p className="text-sm text-[#A3B1A4] line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
                    <span className="text-base font-semibold text-[#F2F5EE] tabular-nums">
                      {formatBDT(product.price)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="px-3.5 py-2 rounded-full border border-white/[0.14] text-xs font-medium text-[#F2F5EE] hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        aria-label={`Add ${product.name} to cart`}
                        className="sage-btn inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Craftsmanship Strip */}
      <section
        id="story"
        aria-label="Our Craft & Delivery Promise"
        className="glass-panel rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-white/[0.10]"
      >
        <div className="pt-2 md:pt-0 md:pr-6 space-y-1.5">
          <p className="text-xs uppercase tracking-[0.14em] text-[#C4D1B8]">
            Local Sourcing
          </p>
          <h3 className="font-display text-lg font-semibold text-[#F2F5EE]">
            Sylhet Leaf &amp; Sundarban Honey
          </h3>
          <p className="text-sm text-[#A3B1A4] leading-relaxed">
            Every hamper pairs estate-picked Bangladeshi black tea and raw
            mangrove honey with small-batch baked cookies.
          </p>
        </div>

        <div className="pt-5 md:pt-0 md:px-6 space-y-1.5">
          <p className="text-xs uppercase tracking-[0.14em] text-[#C4D1B8]">
            Khulna Delivery
          </p>
          <h3 className="font-display text-lg font-semibold text-[#F2F5EE]">
            {formatBDT(insideFee)} Inside Khulna City
          </h3>
          <p className="text-sm text-[#A3B1A4] leading-relaxed">
            Packed carefully in keepsake gift boxes with flat {formatBDT(insideFee)} delivery in
            Khulna and {formatBDT(outsideFee)} nationwide courier.
          </p>
        </div>

        <div className="pt-5 md:pt-0 md:pl-6 space-y-1.5">
          <p className="text-xs uppercase tracking-[0.14em] text-[#C4D1B8]">
            Simple Checkout
          </p>
          <h3 className="font-display text-lg font-semibold text-[#F2F5EE]">
            Cash on Delivery
          </h3>
          <p className="text-sm text-[#A3B1A4] leading-relaxed">
            Order online in seconds without cards or prepayment—inspect your
            gift hamper upon arrival and pay in cash.
          </p>
        </div>
      </section>
    </main>
  );
}
