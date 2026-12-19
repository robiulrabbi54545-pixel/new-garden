import { Leaf, ShoppingBag } from 'lucide-react';

export type ActiveRoute = 'storefront' | 'detail' | 'cart' | 'admin';

interface HeaderProps {
  activeRoute: ActiveRoute;
  cartCount: number;
  storeName?: string;
  onNavigate: (route: ActiveRoute) => void;
}

export function Header({
  activeRoute,
  cartCount,
  storeName = "Rabbi's Garden",
  onNavigate,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.10] bg-[#132218]/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('storefront');
          }}
          className="flex items-center gap-2.5 text-[#F2F5EE] hover:text-[#D5E0CB] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4D1B8] rounded-lg px-1 py-1"
        >
          <span className="w-8 h-8 rounded-full bg-white/[0.08] border border-white/[0.14] flex items-center justify-center text-[#C4D1B8]">
            <Leaf className="w-4 h-4" strokeWidth={1.75} />
          </span>
          <span className="font-display text-lg sm:text-xl font-semibold tracking-tight">
            {storeName}
          </span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('storefront');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b ${
              activeRoute === 'storefront' || activeRoute === 'detail'
                ? 'text-[#F2F5EE] border-[#C4D1B8]'
                : 'text-[#A3B1A4] border-transparent hover:text-[#F2F5EE]'
            }`}
          >
            Hampers
          </a>
          <a
            href="/#story"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('storefront');
              setTimeout(() => {
                document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' });
              }, 60);
            }}
            className="text-[#A3B1A4] hover:text-[#F2F5EE] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent"
          >
            Our Craft
          </a>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('admin');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b ${
              activeRoute === 'admin'
                ? 'text-[#F2F5EE] border-[#C4D1B8]'
                : 'text-[#A3B1A4] border-transparent hover:text-[#F2F5EE]'
            }`}
          >
            Admin Panel
          </a>
        </nav>

        {/* Zone 3: Primary Action (Cart with live item badge + Mobile Admin shortcut) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="md:hidden text-xs font-medium text-[#A3B1A4] hover:text-[#F2F5EE] px-2.5 py-2 rounded-lg whitespace-nowrap shrink-0"
          >
            Admin
          </button>

          <button
            type="button"
            onClick={() => onNavigate('cart')}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="relative inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-sm font-medium text-[#F2F5EE] hover:border-[#C4D1B8]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4D1B8]"
          >
            <ShoppingBag className="w-4 h-4 text-[#C4D1B8]" strokeWidth={1.75} />
            <span>Cart</span>
            <span
              data-testid="cart-badge"
              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#C4D1B8] text-[#132218] text-xs font-semibold tabular-nums"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
