import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  calculateCartTotals,
  DELIVERY_RATES,
  formatBDT,
  validateCheckoutInput,
} from '../lib/storeLogic';
import type { CartItem, DeliveryArea, Order, StoreSettings } from '../types';
import { HamperImage } from './HamperImage';

interface CartCheckoutViewProps {
  cart: CartItem[];
  settings?: StoreSettings;
  onBackToShop: () => void;
  onUpdateQty: (productId: number, delta: number) => void;
  onRemoveItem: (productId: number) => void;
  onOrderSuccess: (order: Order) => void;
}

export function CartCheckoutView({
  cart,
  settings,
  onBackToShop,
  onUpdateQty,
  onRemoveItem,
  onOrderSuccess,
}: CartCheckoutViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryArea, setDeliveryArea] =
    useState<DeliveryArea>('Inside Khulna');
  const [address, setAddress] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const deliveryRates: Record<DeliveryArea, number> = {
    'Inside Khulna': settings?.deliveryInsideKhulna ?? DELIVERY_RATES['Inside Khulna'],
    'Outside Khulna': settings?.deliveryOutsideKhulna ?? DELIVERY_RATES['Outside Khulna'],
  };

  const totals = calculateCartTotals(cart, deliveryArea, deliveryRates);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');

    const errors = validateCheckoutInput(
      { customerName, phone, deliveryArea, address },
      totals.itemCount
    );
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          deliveryArea,
          address,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = (await response.json()) as {
        order?: Order;
        error?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !payload.order) {
        if (payload.errors) setFieldErrors(payload.errors);
        setServerError(
          payload.error || 'Could not place your order. Please try again.'
        );
        return;
      }

      setConfirmedOrder(payload.order);
      onOrderSuccess(payload.order);
    } catch {
      setServerError('Network error while submitting your order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-14">
        <section
          data-testid="order-confirmation"
          className="glass-panel rounded-3xl p-7 sm:p-10 space-y-6 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#C4D1B8] text-[#132218] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" strokeWidth={2} />
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] text-[#C4D1B8]">
              Order Confirmed · Cash on Delivery
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#F2F5EE]">
              Thank you, {confirmedOrder.customerName}
            </h1>
            <p className="text-sm text-[#A3B1A4]">
              Order <strong className="text-[#F2F5EE]">{confirmedOrder.orderNumber}</strong> is now{' '}
              <span className="text-[#D5E0CB] font-medium">{confirmedOrder.status}</span>.
              Our Khulna team will call {confirmedOrder.phone} before dispatch.
            </p>
          </div>

          <div className="text-left rounded-2xl bg-white/[0.04] border border-white/[0.08] p-5 space-y-3">
            <div className="flex justify-between text-xs uppercase tracking-wider text-[#A3B1A4] pb-2 border-b border-white/[0.08]">
              <span>Items Ordered</span>
              <span>Amount</span>
            </div>
            {confirmedOrder.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between text-sm text-[#F2F5EE]"
              >
                <span>
                  {item.name} &times; {item.quantity}
                </span>
                <span className="tabular-nums">
                  {formatBDT(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="pt-3 border-t border-white/[0.08] space-y-1.5 text-sm">
              <div className="flex justify-between text-[#A3B1A4]">
                <span>Delivery ({confirmedOrder.deliveryArea})</span>
                <span className="tabular-nums">
                  {formatBDT(confirmedOrder.deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#F2F5EE] pt-1">
                <span>Total Payable on Delivery</span>
                <span className="tabular-nums">
                  {formatBDT(confirmedOrder.total)}
                </span>
              </div>
            </div>
            <p className="text-xs text-[#A3B1A4] pt-2 border-t border-white/[0.08]">
              Delivery Address: {confirmedOrder.address}
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={onBackToShop}
              className="sage-btn inline-flex items-center justify-center px-8 py-3 rounded-full text-sm font-semibold cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-14 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-sm text-[#F2F5EE] hover:border-[#C4D1B8]/40 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#C4D1B8]" />
          <span>Continue Shopping</span>
        </button>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2F5EE]">
          My Cart
        </h1>
      </div>

      {cart.length === 0 ? (
        <section className="glass-panel rounded-3xl p-10 sm:p-14 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.06] border border-white/[0.12] flex items-center justify-center mx-auto text-[#C4D1B8]">
            <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-[#F2F5EE]">
              Your gift cart is empty
            </h2>
            <p className="text-sm text-[#A3B1A4] max-w-md mx-auto">
              Browse our handcrafted cha, specialty coffee, honey, and cookie
              gift boxes to start building an order.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToShop}
            className="sage-btn inline-flex items-center justify-center px-7 py-3 rounded-full text-sm font-semibold cursor-pointer"
          >
            Explore Gift Hampers
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <section
            aria-label="Cart items"
            className="lg:col-span-7 space-y-4"
          >
            {cart.map((item) => (
              <article
                key={item.productId}
                className="glass-panel rounded-2xl p-4 sm:p-5 flex items-center gap-4"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#101D14] shrink-0">
                  <HamperImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <h2 className="font-display text-base sm:text-lg font-semibold text-[#F2F5EE] truncate">
                    {item.name}
                  </h2>
                  <p className="text-xs text-[#A3B1A4]">{item.category}</p>
                  <p className="text-sm font-semibold text-[#D5E0CB] tabular-nums pt-0.5">
                    {formatBDT(item.price)}
                  </p>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.12]">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => onUpdateQty(item.productId, -1)}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[#F2F5EE] hover:bg-white/[0.10] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="min-w-[1.5ch] text-center text-sm font-medium tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => onUpdateQty(item.productId, 1)}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[#F2F5EE] hover:bg-white/[0.10] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => onRemoveItem(item.productId)}
                    className="p-2 rounded-full text-[#A3B1A4] hover:text-red-300 hover:bg-white/[0.08] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </section>

          {/* Summary & Cash on Delivery Checkout Form */}
          <section
            aria-label="Order summary and Cash on Delivery checkout"
            className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-7 space-y-6"
          >
            <div className="space-y-3 pb-5 border-b border-white/[0.10]">
              <h2 className="font-display text-xl font-semibold text-[#F2F5EE]">
                Order Summary
              </h2>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between text-[#A3B1A4]">
                  <span>Subtotal ({totals.itemCount} items)</span>
                  <span
                    data-testid="cart-subtotal"
                    className="text-[#F2F5EE] font-medium tabular-nums"
                  >
                    {formatBDT(totals.subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#A3B1A4]">
                  <span>Delivery ({deliveryArea})</span>
                  <span
                    data-testid="cart-delivery"
                    className="text-[#F2F5EE] font-medium tabular-nums"
                  >
                    {formatBDT(totals.deliveryCharge)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-base font-semibold text-[#F2F5EE] pt-2 border-t border-white/[0.08]">
                  <span>Total</span>
                  <span data-testid="cart-total" className="tabular-nums text-[#D5E0CB]">
                    {formatBDT(totals.total)}
                  </span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <h3 className="font-display text-lg font-semibold text-[#F2F5EE]">
                Cash on Delivery Details
              </h3>

              {serverError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200"
                >
                  {serverError}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-medium text-[#C4D1B8]"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Nusrat Jahan"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] placeholder-[#A3B1A4]/60 focus:outline-none focus:border-[#C4D1B8]"
                />
                {fieldErrors.customerName && (
                  <p className="text-xs text-red-300">{fieldErrors.customerName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-medium text-[#C4D1B8]"
                >
                  Phone Number
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01712345678"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] placeholder-[#A3B1A4]/60 focus:outline-none focus:border-[#C4D1B8] tabular-nums"
                />
                {fieldErrors.phone && (
                  <p className="text-xs text-red-300">{fieldErrors.phone}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-area"
                  className="block text-xs font-medium text-[#C4D1B8]"
                >
                  Delivery Area
                </label>
                <select
                  id="checkout-area"
                  value={deliveryArea}
                  onChange={(e) =>
                    setDeliveryArea(e.target.value as DeliveryArea)
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[#182A1E] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                >
                  <option value="Inside Khulna">
                    Inside Khulna ({formatBDT(deliveryRates['Inside Khulna'])})
                  </option>
                  <option value="Outside Khulna">
                    Outside Khulna ({formatBDT(deliveryRates['Outside Khulna'])})
                  </option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium text-[#C4D1B8]"
                >
                  Full Delivery Address
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House, Road, Area, Thana (e.g. House 14, Sonadanga R/A, Khulna)"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] placeholder-[#A3B1A4]/60 focus:outline-none focus:border-[#C4D1B8]"
                />
                {fieldErrors.address && (
                  <p className="text-xs text-red-300">{fieldErrors.address}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="sage-btn w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? 'Confirming Order...'
                    : `Confirm Cash on Delivery · ${formatBDT(totals.total)}`}
                </span>
              </button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-[#A3B1A4]">
                <Lock className="w-3.5 h-3.5 text-[#C4D1B8]" />
                <span>Pay in cash upon delivery</span>
              </p>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
