import type {
  CartItem,
  CategoryFilter,
  CheckoutInput,
  DeliveryArea,
  Product,
} from '../types';

export const DELIVERY_RATES: Record<DeliveryArea, number> = {
  'Inside Khulna': 60,
  'Outside Khulna': 120,
};

export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `৳${safe.toLocaleString('en-US')}`;
}

export function filterProducts(
  products: Product[],
  category: CategoryFilter,
  searchQuery: string
): Product[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return products.filter((product) => {
    const matchesCategory =
      category === 'All Hampers' || product.category === category;

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      product.name,
      product.category,
      product.description,
      ...product.whatsInside,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function addToCart(
  cart: CartItem[],
  product: Product,
  quantityToAdd = 1
): CartItem[] {
  const qty = Math.max(1, Math.floor(quantityToAdd));
  const existing = cart.find((item) => item.productId === product.id);
  if (existing) {
    return cart.map((item) =>
      item.productId === product.id
        ? { ...item, quantity: item.quantity + qty }
        : item
    );
  }
  return [
    ...cart,
    {
      productId: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: qty,
    },
  ];
}

export function updateCartQuantity(
  cart: CartItem[],
  productId: number,
  delta: number
): CartItem[] {
  return cart
    .map((item) =>
      item.productId === productId
        ? { ...item, quantity: item.quantity + delta }
        : item
    )
    .filter((item) => item.quantity > 0);
}

export function removeFromCart(cart: CartItem[], productId: number): CartItem[] {
  return cart.filter((item) => item.productId !== productId);
}

export function getCartCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function getDeliveryCharge(
  area: DeliveryArea,
  itemCount: number,
  rates: Record<DeliveryArea, number> = DELIVERY_RATES
): number {
  if (itemCount <= 0) {
    return 0;
  }
  return rates[area] ?? rates['Inside Khulna'] ?? DELIVERY_RATES['Inside Khulna'];
}

export function calculateCartTotals(
  cart: CartItem[],
  area: DeliveryArea,
  rates: Record<DeliveryArea, number> = DELIVERY_RATES
): {
  subtotal: number;
  deliveryCharge: number;
  total: number;
  itemCount: number;
} {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const itemCount = getCartCount(cart);
  const deliveryCharge = getDeliveryCharge(area, itemCount, rates);
  return {
    subtotal,
    deliveryCharge,
    total: subtotal + deliveryCharge,
    itemCount,
  };
}

export function parseWhatsInside(raw: string): string[] {
  return raw
    .split(/[\n,]+/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

export function validateCheckoutInput(
  input: CheckoutInput,
  cartCount: number
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (cartCount <= 0) {
    errors.cart = 'Your cart is empty. Add a gift hamper before placing an order.';
  }

  if (input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  }

  const cleanedPhone = input.phone.replace(/[\s-]/g, '');
  if (!/^(\+?880|0)?1[3-9]\d{8}$/.test(cleanedPhone)) {
    errors.phone = 'Enter a valid Bangladesh mobile number (e.g. 01712345678).';
  }

  if (
    input.deliveryArea !== 'Inside Khulna' &&
    input.deliveryArea !== 'Outside Khulna'
  ) {
    errors.deliveryArea = 'Please select a valid delivery area.';
  }

  if (input.address.trim().length < 8) {
    errors.address = 'Please enter your complete house, road, and area address.';
  }

  return errors;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeCredentialInput(value: string): string {
  return String(value ?? '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .trim();
}

export function validateAdminSettingsInput(input: {
  email: string;
  currentPassword: string;
  newPassword?: string;
  confirmPassword?: string;
}): string | null {
  const email = normalizeCredentialInput(input.email);
  const currentPassword = normalizeCredentialInput(input.currentPassword);
  const newPassword = normalizeCredentialInput(input.newPassword || '');
  const confirmPassword = normalizeCredentialInput(input.confirmPassword || '');

  if (email.length < 3) {
    return 'Please enter a valid admin email or username.';
  }
  if (!currentPassword) {
    return 'Please enter your current password to save changes.';
  }
  if (newPassword) {
    if (newPassword.length < 12) {
      return 'New password must be at least 12 characters long.';
    }
    if (newPassword !== confirmPassword) {
      return 'New password and confirmation do not match.';
    }
  }
  return null;
}

export function validateAdminProfileInput(input: {
  name: string;
  email: string;
  phone?: string;
}): string | null {
  const name = normalizeCredentialInput(input.name);
  const email = normalizeCredentialInput(input.email);
  if (name.length < 2) {
    return 'Admin name must be at least 2 characters long.';
  }
  if (email.length < 3) {
    return 'Please enter a valid admin email or username.';
  }
  return null;
}

export function validatePasswordChangeInput(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): string | null {
  const currentPassword = normalizeCredentialInput(input.currentPassword);
  const newPassword = normalizeCredentialInput(input.newPassword);
  const confirmPassword = normalizeCredentialInput(input.confirmPassword);

  if (!currentPassword) {
    return 'Please enter your current password.';
  }
  if (newPassword.length < 12) {
    return 'New password must be at least 12 characters long.';
  }
  if (newPassword !== confirmPassword) {
    return 'New password and confirmation do not match.';
  }
  return null;
}

export function validateStoreSettingsInput(input: {
  storeName: string;
  deliveryInsideKhulna: number;
  deliveryOutsideKhulna: number;
}): string | null {
  if (input.storeName.trim().length < 2) {
    return 'Store name must be at least 2 characters long.';
  }
  if (
    !Number.isFinite(input.deliveryInsideKhulna) ||
    input.deliveryInsideKhulna < 0
  ) {
    return 'Inside Khulna delivery charge must be 0 or more.';
  }
  if (
    !Number.isFinite(input.deliveryOutsideKhulna) ||
    input.deliveryOutsideKhulna < 0
  ) {
    return 'Outside Khulna delivery charge must be 0 or more.';
  }
  return null;
}

export function isActiveHamper(product: Product): boolean {
  if (product.isActive === false) {
    return false;
  }
  return (
    product.category === 'Gift Boxes' || /\bhamper\b/i.test(product.name)
  );
}

export function countActiveHampers(products: Product[]): number {
  return products.filter(isActiveHamper).length;
}

export function generateUniqueOrderNumber(
  existingOrderNumbers: Set<string>,
  tokenGenerator: () => string,
  maxAttempts = 10
): string {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const token = tokenGenerator().replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8);
    if (token.length < 6) {
      continue;
    }
    const candidate = `RG-${token}`;
    if (!existingOrderNumbers.has(candidate)) {
      return candidate;
    }
  }
  throw new Error('Could not generate a unique order number after multiple attempts.');
}

export interface LoginRateLimiterOptions {
  maxAttempts?: number;
  windowMs?: number;
}

export function createLoginRateLimiter(options: LoginRateLimiterOptions = {}) {
  const maxAttempts = options.maxAttempts ?? 5;
  const windowMs = options.windowMs ?? 60_000;
  const attempts = new Map<string, { count: number; resetAt: number }>();

  function getEntry(key: string, now: number) {
    const entry = attempts.get(key);
    if (!entry || now >= entry.resetAt) {
      attempts.delete(key);
      return null;
    }
    return entry;
  }

  return {
    check(key: string, now = Date.now()): { allowed: boolean; retryAfterSeconds: number } {
      const entry = getEntry(key, now);
      if (!entry || entry.count < maxAttempts) {
        return { allowed: true, retryAfterSeconds: 0 };
      }
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
      };
    },
    hit(key: string, now = Date.now()): number {
      const entry = getEntry(key, now);
      if (!entry) {
        attempts.set(key, { count: 1, resetAt: now + windowMs });
        return 1;
      }
      entry.count += 1;
      attempts.set(key, entry);
      return entry.count;
    },
    clear(key: string): void {
      attempts.delete(key);
    },
  };
}


