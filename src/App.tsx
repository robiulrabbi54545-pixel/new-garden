import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminView } from './components/AdminView';
import { CartCheckoutView } from './components/CartCheckoutView';
import { Footer } from './components/Footer';
import { Header, type ActiveRoute } from './components/Header';
import { ProductDetailView } from './components/ProductDetailView';
import { StorefrontView } from './components/StorefrontView';
import {
  addToCart,
  filterProducts,
  getCartCount,
  removeFromCart,
  updateCartQuantity,
} from './lib/storeLogic';
import type { CartItem, CategoryFilter, Product, StoreSettings } from './types';

const CART_STORAGE_KEY = 'rabbis_garden_cart_v1';

function readInitialRoute(): { route: ActiveRoute; productId: number | null } {
  if (typeof window === 'undefined') {
    return { route: 'storefront', productId: null };
  }
  const path = window.location.pathname;
  if (path.startsWith('/admin')) {
    return { route: 'admin', productId: null };
  }
  if (path.startsWith('/cart')) {
    return { route: 'cart', productId: null };
  }
  const productMatch = path.match(/^\/products\/(\d+)/);
  if (productMatch) {
    return { route: 'detail', productId: Number(productMatch[1]) };
  }
  return { route: 'storefront', productId: null };
}

function readInitialSearch(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  return params.get('search') || '';
}

export default function App() {
  const initial = readInitialRoute();
  const [route, setRoute] = useState<ActiveRoute>(initial.route);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    initial.productId
  );

  const [products, setProducts] = useState<Product[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings | undefined>(undefined);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('All Hampers');
  const [searchQuery, setSearchQuery] = useState<string>(readInitialSearch);
  const [toast, setToast] = useState<string>('');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage failure
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage failure
    }
  }, [cart]);

  const fetchStoreData = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const [prodRes, settingsRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/settings'),
      ]);
      const data = (await prodRes.json()) as { products: Product[] };
      setProducts(Array.isArray(data.products) ? data.products : []);
      if (settingsRes.ok) {
        const sData = (await settingsRes.json()) as { settings?: StoreSettings };
        if (sData.settings) setStoreSettings(sData.settings);
      }
    } catch {
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    fetchStoreData();
  }, [fetchStoreData]);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = readInitialRoute();
      setRoute(next.route);
      setSelectedProductId(next.productId);
      setSearchQuery(readInitialSearch());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync ?search= query parameter cleanly on storefront
  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (route === 'storefront') {
      const url = new URL(window.location.href);
      if (q.trim()) {
        url.searchParams.set('search', q);
      } else {
        url.searchParams.delete('search');
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const navigateTo = (nextRoute: ActiveRoute, productId: number | null = null) => {
    setRoute(nextRoute);
    setSelectedProductId(productId);
    setToast('');
    let nextPath = '/';
    if (nextRoute === 'admin') nextPath = '/admin';
    else if (nextRoute === 'cart') nextPath = '/cart';
    else if (nextRoute === 'detail' && productId !== null) {
      nextPath = `/products/${productId}`;
    }
    window.history.pushState({}, '', nextPath);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectProduct = (product: Product) => {
    navigateTo('detail', product.id);
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => addToCart(prev, product, quantity));
    setToast(`Added ${product.name} to cart`);
    setTimeout(() => setToast(''), 2200);
  };

  const filteredProducts = useMemo(
    () => filterProducts(products, selectedCategory, searchQuery),
    [products, selectedCategory, searchQuery]
  );

  const activeProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId]
  );

  const cartCount = getCartCount(cart);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeRoute={route}
        cartCount={cartCount}
        storeName={storeSettings?.storeName}
        onNavigate={(next) => navigateTo(next)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-5 z-50 px-5 py-2.5 rounded-full bg-[#C4D1B8] text-[#132218] text-xs font-semibold shadow-lg pointer-events-none"
        >
          {toast}
        </div>
      )}

      <div className="flex-1">
        {route === 'storefront' && (
          <StorefrontView
            products={filteredProducts}
            allProductsCount={products.length}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            settings={storeSettings}
            onCategoryChange={setSelectedCategory}
            onSearchChange={handleSearchChange}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            loading={loadingProducts}
          />
        )}

        {route === 'detail' && (
          activeProduct ? (
            <ProductDetailView
              product={activeProduct}
              onBack={() => navigateTo('storefront')}
              onAddToCart={handleAddToCart}
            />
          ) : (
            <main className="max-w-3xl mx-auto px-4 pt-14 pb-20 text-center space-y-4">
              <h1 className="font-display text-2xl text-[#F2F5EE]">
                {loadingProducts ? 'Loading hamper...' : 'Gift hamper not found'}
              </h1>
              <button
                type="button"
                onClick={() => navigateTo('storefront')}
                className="sage-btn px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              >
                Back to Storefront
              </button>
            </main>
          )
        )}

        {route === 'cart' && (
          <CartCheckoutView
            cart={cart}
            settings={storeSettings}
            onBackToShop={() => navigateTo('storefront')}
            onUpdateQty={(id, delta) =>
              setCart((prev) => updateCartQuantity(prev, id, delta))
            }
            onRemoveItem={(id) => setCart((prev) => removeFromCart(prev, id))}
            onOrderSuccess={() => setCart([])}
          />
        )}

        {route === 'admin' && (
          <AdminView
            onStoreChanged={fetchStoreData}
            onBackToStore={() => navigateTo('storefront')}
          />
        )}
      </div>

      <Footer settings={storeSettings} onNavigate={(next) => navigateTo(next)} />
    </div>
  );
}
