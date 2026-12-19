import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coffee,
  Cookie,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { formatBDT } from '../lib/storeLogic';
import type { Product } from '../types';
import { HamperImage } from './HamperImage';

interface ProductDetailViewProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

const INSIDE_ICONS = [Coffee, Cookie, Gift, Sparkles];

export function ProductDetailView({
  product,
  onBack,
  onAddToCart,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-12 space-y-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-sm text-[#F2F5EE] hover:border-[#C4D1B8]/40 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#C4D1B8]" />
          <span>Back to Hampers</span>
        </button>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Large Product Photo */}
        <div className="lg:col-span-6 glass-panel rounded-3xl overflow-hidden bg-[#101D14]">
          <div className="aspect-[4/3]">
            <HamperImage
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] text-[#C4D1B8]">
              {product.category}
              <span aria-hidden="true"> · </span>
              <span>Ready to Gift</span>
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F2F5EE] leading-tight">
              {product.name}
            </h1>
            <p className="text-2xl font-semibold text-[#D5E0CB] tabular-nums pt-1">
              {formatBDT(product.price)}
            </p>
          </div>

          <p className="text-sm sm:text-base text-[#A3B1A4] leading-relaxed">
            {product.description}
          </p>

          {/* What's Inside */}
          <div className="space-y-3 pt-2 border-t border-white/[0.10]">
            <h2 className="text-xs uppercase tracking-[0.14em] text-[#C4D1B8] font-medium">
              What&apos;s Inside This Hamper
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              {product.whatsInside.map((item, idx) => {
                const Icon = INSIDE_ICONS[idx % INSIDE_ICONS.length];
                return (
                  <li
                    key={`${item}-${idx}`}
                    className="flex items-center gap-3 py-1.5"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#C4D1B8]/15 text-[#C4D1B8] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </span>
                    <span className="text-sm text-[#F2F5EE] leading-snug">
                      {item}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="pt-4 border-t border-white/[0.10] flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="inline-flex items-center justify-between sm:justify-start gap-3 px-4 py-2 rounded-full bg-white/[0.06] border border-white/[0.12]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#F2F5EE] hover:bg-white/[0.10] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span
                data-testid="detail-quantity"
                className="min-w-[2ch] text-center text-sm font-semibold tabular-nums"
              >
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#F2F5EE] hover:bg-white/[0.10] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="sage-btn flex-1 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold cursor-pointer"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Cart</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    Add to Cart · {formatBDT(product.price * quantity)}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
