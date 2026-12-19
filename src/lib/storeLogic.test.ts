import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addToCart,
  calculateCartTotals,
  countActiveHampers,
  createLoginRateLimiter,
  filterProducts,
  formatBDT,
  generateUniqueOrderNumber,
  getCartCount,
  normalizeCredentialInput,
  parseWhatsInside,
  removeFromCart,
  updateCartQuantity,
  validateAdminProfileInput,
  validateAdminSettingsInput,
  validateCheckoutInput,
  validatePasswordChangeInput,
  validateStoreSettingsInput,
} from './storeLogic';
import type { Product } from '../types';

const sampleProducts: Product[] = [
  {
    id: 1,
    name: 'Royal Cha-Cookies Box',
    slug: 'royal-cha-cookies-box',
    category: 'Tea & Coffee',
    price: 1250,
    description: 'Sylhet black tea paired with almond butter cookies.',
    whatsInside: ['Sylhet Tea Tin', 'Almond Cookies', 'Sage Mug'],
    imageUrl: '/src/assets/images/sample1.jpg',
    createdAt: '2026-12-01T00:00:00Z',
  },
  {
    id: 2,
    name: 'Sundarban Honey & Mug Set',
    slug: 'sundarban-honey-mug-set',
    category: 'Honey & Mugs',
    price: 1450,
    description: 'Raw Sundarban wildflower honey with two ceramic mugs.',
    whatsInside: ['250g Wildflower Honey', '2 Ceramic Mugs', 'Wooden Dipper'],
    imageUrl: '/src/assets/images/sample2.jpg',
    createdAt: '2026-12-01T00:00:00Z',
  },
  {
    id: 3,
    name: 'Artisan Cookie Assortment',
    slug: 'artisan-cookie-assortment',
    category: 'Cookies & Sweets',
    price: 850,
    description: 'Hazelnut, cardamom, and dark chocolate shortbread.',
    whatsInside: ['Hazelnut Shortbread', 'Cardamom Biscuits'],
    imageUrl: '/src/assets/images/sample3.jpg',
    createdAt: '2026-12-01T00:00:00Z',
  },
];

test('formatBDT formats currency cleanly with Taka symbol', () => {
  assert.equal(formatBDT(850), '৳850');
  assert.equal(formatBDT(1250), '৳1,250');
});

test('filterProducts filters by category and search query', () => {
  assert.equal(filterProducts(sampleProducts, 'All Hampers', '').length, 3);
  assert.equal(filterProducts(sampleProducts, 'Tea & Coffee', '').length, 1);
  assert.equal(filterProducts(sampleProducts, 'All Hampers', 'Sundarban').length, 1);
  assert.equal(filterProducts(sampleProducts, 'Cookies & Sweets', 'Sundarban').length, 0);
  assert.equal(filterProducts(sampleProducts, 'All Hampers', 'Cardamom').length, 1);
});

test('cart operations add, increment, decrement, remove, and compute totals', () => {
  let cart = addToCart([], sampleProducts[0]);
  assert.equal(getCartCount(cart), 1);

  cart = addToCart(cart, sampleProducts[0], 1);
  assert.equal(getCartCount(cart), 2);
  assert.equal(cart[0].quantity, 2);

  cart = addToCart(cart, sampleProducts[2], 1);
  assert.equal(getCartCount(cart), 3);

  const khulnaTotals = calculateCartTotals(cart, 'Inside Khulna');
  assert.equal(khulnaTotals.subtotal, 1250 * 2 + 850);
  assert.equal(khulnaTotals.deliveryCharge, 60);
  assert.equal(khulnaTotals.total, 3350 + 60);

  const outsideTotals = calculateCartTotals(cart, 'Outside Khulna');
  assert.equal(outsideTotals.deliveryCharge, 120);
  assert.equal(outsideTotals.total, 3350 + 120);

  cart = updateCartQuantity(cart, sampleProducts[0].id, -2);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].productId, sampleProducts[2].id);

  cart = removeFromCart(cart, sampleProducts[2].id);
  assert.equal(cart.length, 0);
  assert.equal(calculateCartTotals(cart, 'Inside Khulna').total, 0);
});

test('validateCheckoutInput rejects invalid data and accepts valid Bangladesh COD details', () => {
  const invalidErrors = validateCheckoutInput(
    {
      customerName: 'A',
      phone: '12345',
      deliveryArea: 'Inside Khulna',
      address: 'Short',
    },
    0
  );
  assert.ok(invalidErrors.cart);
  assert.ok(invalidErrors.customerName);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.address);

  const validErrors = validateCheckoutInput(
    {
      customerName: 'Nusrat Jahan',
      phone: '01712345678',
      deliveryArea: 'Inside Khulna',
      address: 'House 14, Road 3, Sonadanga Residential Area, Khulna',
    },
    2
  );
  assert.deepEqual(validErrors, {});
});

test('parseWhatsInside splits comma and newline separated entries', () => {
  assert.deepEqual(parseWhatsInside('Sylhet Tea, Almond Cookies\nCeramic Mug'), [
    'Sylhet Tea',
    'Almond Cookies',
    'Ceramic Mug',
  ]);
});

test('normalizeCredentialInput trims spaces, NBSP, and zero-width characters', () => {
  assert.equal(normalizeCredentialInput('  admin@rabbisgarden.com \n'), 'admin@rabbisgarden.com');
  assert.equal(normalizeCredentialInput('\u200B RabbisGarden2026!\u00A0'), 'RabbisGarden2026!');
});

test('validateAdminSettingsInput validates email, current password, and matching new password', () => {
  assert.ok(
    validateAdminSettingsInput({
      email: 'ab',
      currentPassword: 'old',
    })
  );
  assert.ok(
    validateAdminSettingsInput({
      email: 'admin@rabbisgarden.com',
      currentPassword: '',
    })
  );
  assert.ok(
    validateAdminSettingsInput({
      email: 'admin@rabbisgarden.com',
      currentPassword: 'old',
      newPassword: 'short',
      confirmPassword: 'short',
    })
  );
  assert.ok(
    validateAdminSettingsInput({
      email: 'admin@rabbisgarden.com',
      currentPassword: 'old',
      newPassword: 'NewPassword123',
      confirmPassword: 'Mismatch123',
    })
  );
  assert.equal(
    validateAdminSettingsInput({
      email: 'owner@rabbisgarden.com',
      currentPassword: 'RabbisGarden2026!',
      newPassword: 'NewPassword123',
      confirmPassword: 'NewPassword123',
    }),
    null
  );
});

test('admin profile, password change, store settings, and custom delivery rates validate properly', () => {
  assert.ok(validateAdminProfileInput({ name: 'A', email: 'a@b.com' }));
  assert.equal(
    validateAdminProfileInput({ name: 'Rabbi Hasan', email: 'admin@rabbisgarden.com' }),
    null
  );

  assert.ok(
    validatePasswordChangeInput({
      currentPassword: 'old',
      newPassword: 'ShortPass1!',
      confirmPassword: 'ShortPass1!',
    })
  );
  assert.equal(
    validatePasswordChangeInput({
      currentPassword: 'old',
      newPassword: 'StrongPassword123!',
      confirmPassword: 'StrongPassword123!',
    }),
    null
  );

  assert.ok(
    validateStoreSettingsInput({
      storeName: '',
      deliveryInsideKhulna: 70,
      deliveryOutsideKhulna: 130,
    })
  );
  assert.equal(
    validateStoreSettingsInput({
      storeName: "Rabbi's Garden",
      deliveryInsideKhulna: 70,
      deliveryOutsideKhulna: 130,
    }),
    null
  );

  const cart = addToCart([], sampleProducts[0], 1);
  const customTotals = calculateCartTotals(cart, 'Inside Khulna', {
    'Inside Khulna': 80,
    'Outside Khulna': 150,
  });
  assert.equal(customTotals.deliveryCharge, 80);
  assert.equal(customTotals.total, 1330);
});

test('countActiveHampers counts only active qualifying hampers', () => {
  const catalog: Product[] = [
    { ...sampleProducts[0], category: 'Gift Boxes', isActive: true },
    { ...sampleProducts[1], category: 'Honey & Mugs', name: 'Sundarban Honey & Mug Set', isActive: true },
    { ...sampleProducts[2], category: 'Tea & Coffee', name: 'Khulna Evening Coffee Hamper', isActive: true },
    { ...sampleProducts[0], id: 4, category: 'Gift Boxes', name: 'Inactive Box', isActive: false },
  ];
  assert.equal(countActiveHampers(catalog), 2);
});

test('generateUniqueOrderNumber retries on collisions and stays unpredictable', () => {
  const existing = new Set(['RG-AAAAAAAA']);
  const tokens = ['AAAAAAAA', 'BBBB1234'];
  let idx = 0;
  const generated = generateUniqueOrderNumber(existing, () => tokens[idx++]);
  assert.equal(generated, 'RG-BBBB1234');
});

test('login rate limiter blocks repeated failures and resets on clear', () => {
  const limiter = createLoginRateLimiter({ maxAttempts: 5, windowMs: 60_000 });
  const key = 'admin@example.com|127.0.0.1';
  for (let i = 0; i < 4; i += 1) {
    limiter.hit(key, 1000);
    assert.equal(limiter.check(key, 1000).allowed, true);
  }
  limiter.hit(key, 1000);
  const blocked = limiter.check(key, 1000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);
  limiter.clear(key);
  assert.equal(limiter.check(key, 1000).allowed, true);
});


