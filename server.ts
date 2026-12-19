import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { SEED_ORDERS, SEED_PRODUCTS } from './src/data/seedProducts';
import {
  createLoginRateLimiter,
  DELIVERY_RATES,
  generateUniqueOrderNumber,
  normalizeCredentialInput,
  parseWhatsInside,
  slugify,
  validateAdminProfileInput,
  validateAdminSettingsInput,
  validateCheckoutInput,
  validatePasswordChangeInput,
  validateStoreSettingsInput,
} from './src/lib/storeLogic';
import type {
  AdminProfile,
  DeliveryArea,
  HamperCategory,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  StoreSettings,
} from './src/types';

dotenv.config();

interface AdminRecord extends AdminProfile {
  passwordHash: string;
}

interface StoreData {
  admin: AdminRecord;
  settings: StoreSettings;
  sessionSecret: string;
  products: Product[];
  orders: Order[];
  nextProductId: number;
  nextOrderId: number;
}

const PORT = 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.join(ROOT_DIR, 'public', 'uploads', 'products');
const AVATARS_DIR = path.join(ROOT_DIR, 'public', 'uploads', 'avatars');

const DEFAULT_ADMIN_NAME = "Rabbi's Garden Admin";
const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@rabbisgarden.com';
const SESSION_COOKIE = 'rg_admin_session';
const loginRateLimiter = createLoginRateLimiter({
  maxAttempts: Math.max(1, Number(process.env.ADMIN_LOGIN_MAX_ATTEMPTS) || 5),
  windowMs: Math.max(10_000, (Number(process.env.ADMIN_LOGIN_DECAY_SECONDS) || 60) * 1000),
});

function resolveInitialAdminPassword(): string {
  const envPass = normalizeCredentialInput(process.env.ADMIN_PASSWORD || '');
  if (envPass) {
    if (envPass.length < 12) {
      throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
    }
    return envPass;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('ADMIN_PASSWORD environment variable is required in production when initializing a new admin store.');
  }
  return crypto.randomBytes(16).toString('hex');
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Rabbi's Garden",
  tagline: 'Handcrafted Cha, Coffee & Sweet Gift Hampers',
  location: 'Khulna, Bangladesh',
  contactPhone: '+880 1700-000000',
  deliveryInsideKhulna: DELIVERY_RATES['Inside Khulna'],
  deliveryOutsideKhulna: DELIVERY_RATES['Outside Khulna'],
  heroHeadline: 'Handcrafted Cha, Coffee & Sweet Hampers',
  heroSubtext:
    'Curated keepsake boxes blending single-origin Sylhet tea, dark Arabica coffee, raw Sundarban wildflower honey, ceramic mugs, and freshly baked cookies.',
};

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function createInitialStore(): StoreData {
  return {
    admin: {
      name: DEFAULT_ADMIN_NAME,
      email: DEFAULT_ADMIN_EMAIL,
      phone: '+880 1700-000000',
      avatarUrl: '',
      passwordHash: hashPassword(resolveInitialAdminPassword()),
    },
    settings: { ...DEFAULT_SETTINGS },
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    products: SEED_PRODUCTS,
    orders: SEED_ORDERS,
    nextProductId: SEED_PRODUCTS.length + 1,
    nextOrderId: SEED_ORDERS.length + 1,
  };
}

function ensureDirectories() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.mkdirSync(AVATARS_DIR, { recursive: true });
}

function toPublicAdmin(admin: AdminRecord): AdminProfile {
  return {
    name: admin.name || DEFAULT_ADMIN_NAME,
    email: admin.email,
    phone: admin.phone || '',
    avatarUrl: admin.avatarUrl || '',
  };
}

function readStore(): StoreData {
  ensureDirectories();
  if (!fs.existsSync(DATA_FILE)) {
    const initial = createInitialStore();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    if (!Array.isArray(parsed.products) || !Array.isArray(parsed.orders)) {
      throw new Error('Corrupt store shape');
    }
    let mutated = false;
    if (!parsed.admin || !parsed.admin.email || !parsed.admin.passwordHash) {
      parsed.admin = {
        name: DEFAULT_ADMIN_NAME,
        email: DEFAULT_ADMIN_EMAIL,
        phone: '+880 1700-000000',
        avatarUrl: '',
        passwordHash: hashPassword(resolveInitialAdminPassword()),
      };
      mutated = true;
    } else {
      if (typeof parsed.admin.name !== 'string' || !parsed.admin.name.trim()) {
        parsed.admin.name = DEFAULT_ADMIN_NAME;
        mutated = true;
      }
      if (typeof parsed.admin.phone !== 'string') {
        parsed.admin.phone = '+880 1700-000000';
        mutated = true;
      }
      if (typeof parsed.admin.avatarUrl !== 'string') {
        parsed.admin.avatarUrl = '';
        mutated = true;
      }
    }
    if (!parsed.settings) {
      parsed.settings = { ...DEFAULT_SETTINGS };
      mutated = true;
    } else {
      const merged = { ...DEFAULT_SETTINGS, ...parsed.settings };
      if (JSON.stringify(merged) !== JSON.stringify(parsed.settings)) {
        parsed.settings = merged;
        mutated = true;
      }
    }
    if (!parsed.sessionSecret) {
      parsed.sessionSecret = crypto.randomBytes(32).toString('hex');
      mutated = true;
    }
    const hydrated = parsed as StoreData;
    if (mutated) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(hydrated, null, 2), 'utf-8');
    }
    return hydrated;
  } catch {
    const fallback = createInitialStore();
    fs.writeFileSync(DATA_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function writeStore(data: StoreData) {
  ensureDirectories();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  return cookieHeader.split(';').reduce<Record<string, string>>((acc, pair) => {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const key = pair.slice(0, idx).trim();
      const val = decodeURIComponent(pair.slice(idx + 1).trim());
      acc[key] = val;
    }
    return acc;
  }, {});
}

function createSessionToken(secret: string): string {
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
  const payload = `${expiresAt}.${crypto.randomBytes(12).toString('hex')}`;
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined, secret: string): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [expiresStr, nonce, providedSig] = parts;
  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now() || !nonce) {
    return false;
  }
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${expiresStr}.${nonce}`)
    .digest('hex');
  if (providedSig.length !== expectedSig.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(providedSig, 'utf-8'),
    Buffer.from(expectedSig, 'utf-8')
  );
}

function isAdminAuthenticated(req: Request): boolean {
  const store = readStore();
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (verifySessionToken(bearerToken, store.sessionSecret)) return true;
  }
  const cookies = parseCookies(req.headers.cookie);
  return verifySessionToken(cookies[SESSION_COOKIE], store.sessionSecret);
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({ error: 'Unauthorized. Please log in as admin.' });
    return;
  }
  next();
}

function saveBase64Image(
  imageDataUrl: string,
  targetDir: string,
  publicPrefix: string,
  originalName?: string,
  fallbackStem = 'image'
): string | null {
  const match = imageDataUrl.match(
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/
  );
  if (!match) return null;

  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error('Image exceeds 5MB upload limit.');
  }

  const safeStem =
    slugify((originalName || fallbackStem).replace(/\.[^.]+$/, '')) || fallbackStem;
  const filename = `${Date.now()}-${safeStem}.${ext}`;
  ensureDirectories();
  fs.writeFileSync(path.join(targetDir, filename), buffer);
  return `${publicPrefix}/${filename}`;
}

function saveBase64ProductImage(
  imageDataUrl: string,
  originalName?: string
): string | null {
  return saveBase64Image(imageDataUrl, UPLOADS_DIR, '/uploads/products', originalName, 'hamper');
}

function saveBase64AvatarImage(
  imageDataUrl: string,
  originalName?: string
): string | null {
  return saveBase64Image(imageDataUrl, AVATARS_DIR, '/uploads/avatars', originalName, 'admin-avatar');
}

function deleteLocalUpload(publicPath: string | undefined, expectedPrefix: string) {
  if (!publicPath || !publicPath.startsWith(expectedPrefix)) return;
  const relative = publicPath.replace(/^\/+/, '');
  const fullPath = path.join(ROOT_DIR, 'public', relative);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // ignore cleanup error
    }
  }
}

async function startServer() {
  ensureDirectories();
  readStore();

  const app = express();
  app.use(express.json({ limit: '8mb' }));
  app.use('/uploads', express.static(path.join(ROOT_DIR, 'public', 'uploads')));

  // Public Storefront Endpoints
  app.get('/api/products', (req, res) => {
    const store = readStore();
    const category = String(req.query.category || 'All Hampers');
    const search = String(req.query.search || '').trim().toLowerCase();

    const filtered = store.products.filter((product) => {
      const catMatch = category === 'All Hampers' || product.category === category;
      if (!catMatch) return false;
      if (!search) return true;
      const haystack = [
        product.name,
        product.category,
        product.description,
        ...product.whatsInside,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(search);
    });

    res.json({ products: filtered });
  });

  // Public Store Settings Endpoint
  app.get('/api/settings', (_req, res) => {
    const store = readStore();
    res.json({ settings: store.settings });
  });

  app.get('/api/products/:id', (req, res) => {
    const store = readStore();
    const idParam = req.params.id;
    const product = store.products.find(
      (p) => String(p.id) === idParam || p.slug === idParam
    );
    if (!product) {
      res.status(404).json({ error: 'Gift hamper not found.' });
      return;
    }
    res.json({ product });
  });

  // Cash on Delivery Order Submission
  app.post('/api/orders', (req, res) => {
    const store = readStore();
    const {
      customerName = '',
      phone = '',
      deliveryArea = 'Inside Khulna',
      address = '',
      items = [],
    } = req.body as {
      customerName?: string;
      phone?: string;
      deliveryArea?: DeliveryArea;
      address?: string;
      items?: Array<{ productId: number; quantity: number }>;
    };

    const validItems: OrderItem[] = [];
    for (const rawItem of Array.isArray(items) ? items : []) {
      const product = store.products.find((p) => p.id === Number(rawItem.productId));
      const qty = Math.floor(Number(rawItem.quantity));
      if (product && qty > 0 && qty <= 50) {
        validItems.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: qty,
        });
      }
    }

    const totalQuantity = validItems.reduce((sum, item) => sum + item.quantity, 0);
    const errors = validateCheckoutInput(
      {
        customerName: String(customerName),
        phone: String(phone),
        deliveryArea,
        address: String(address),
      },
      totalQuantity
    );

    if (Object.keys(errors).length > 0) {
      res.status(422).json({ error: Object.values(errors)[0], errors });
      return;
    }

    const subtotal = validItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const deliveryCharge =
      deliveryArea === 'Outside Khulna'
        ? store.settings.deliveryOutsideKhulna
        : store.settings.deliveryInsideKhulna;
    const total = subtotal + deliveryCharge;

    const existingNumbers = new Set(store.orders.map((o) => o.orderNumber));
    const uniqueOrderNumber = generateUniqueOrderNumber(
      existingNumbers,
      () => crypto.randomBytes(4).toString('hex')
    );

    const id = store.nextOrderId;
    const newOrder: Order = {
      id,
      orderNumber: uniqueOrderNumber,
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      deliveryArea,
      address: String(address).trim(),
      items: validItems,
      subtotal,
      deliveryCharge,
      total,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    store.orders.unshift(newOrder);
    store.nextOrderId += 1;
    writeStore(store);

    res.status(201).json({ order: newOrder });
  });

  // Admin Auth Endpoints
  app.get('/api/admin/session', (req, res) => {
    const authenticated = isAdminAuthenticated(req);
    if (!authenticated) {
      res.json({ authenticated: false });
      return;
    }
    const store = readStore();
    res.json({ authenticated: true, admin: toPublicAdmin(store.admin), email: store.admin.email });
  });

  app.post('/api/admin/login', (req, res) => {
    const store = readStore();
    const { email = '', password = '' } = req.body as {
      email?: string;
      password?: string;
    };

    const normalizedEmail = normalizeCredentialInput(email).toLowerCase();
    const normalizedPassword = normalizeCredentialInput(password);
    const clientIp =
      String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
      req.ip ||
      'unknown';
    const throttleKey = `${normalizedEmail}|${clientIp}`;

    const rateCheck = loginRateLimiter.check(throttleKey);
    if (!rateCheck.allowed) {
      res.status(429).json({
        error: `Too many failed login attempts. Please wait ${rateCheck.retryAfterSeconds} seconds before trying again.`,
      });
      return;
    }

    if (
      normalizedEmail !== store.admin.email.toLowerCase() ||
      !verifyPassword(normalizedPassword, store.admin.passwordHash)
    ) {
      loginRateLimiter.hit(throttleKey);
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }

    loginRateLimiter.clear(throttleKey);

    const token = createSessionToken(store.sessionSecret);
    const isHttps =
      req.secure || req.headers['x-forwarded-proto'] === 'https';
    const cookieFlags = isHttps
      ? 'Path=/; HttpOnly; SameSite=None; Secure; Max-Age=86400'
      : 'Path=/; HttpOnly; SameSite=Lax; Max-Age=86400';

    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=${encodeURIComponent(token)}; ${cookieFlags}`
    );
    res.json({ authenticated: true, email: store.admin.email, token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const isHttps =
      req.secure || req.headers['x-forwarded-proto'] === 'https';
    const cookieFlags = isHttps
      ? 'Path=/; HttpOnly; SameSite=None; Secure; Max-Age=0'
      : 'Path=/; HttpOnly; SameSite=Lax; Max-Age=0';
    res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; ${cookieFlags}`);
    res.json({ authenticated: false });
  });

  // Protected Admin Dashboard Endpoints
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json({
      adminEmail: store.admin.email,
      admin: toPublicAdmin(store.admin),
      settings: store.settings,
      products: store.products,
      orders: store.orders,
    });
  });

  app.put('/api/admin/profile', requireAdmin, (req, res) => {
    const store = readStore();
    const {
      name = '',
      email = '',
      phone = '',
      avatarUrl = '',
      avatarDataUrl = '',
      avatarFileName = '',
      removeAvatar = false,
    } = req.body as {
      name?: string;
      email?: string;
      phone?: string;
      avatarUrl?: string;
      avatarDataUrl?: string;
      avatarFileName?: string;
      removeAvatar?: boolean;
    };

    const validationError = validateAdminProfileInput({ name, email, phone });
    if (validationError) {
      res.status(422).json({ error: validationError });
      return;
    }

    let nextAvatarUrl = removeAvatar
      ? ''
      : String(avatarUrl).trim() || store.admin.avatarUrl;

    if (removeAvatar && store.admin.avatarUrl) {
      deleteLocalUpload(store.admin.avatarUrl, '/uploads/avatars/');
    }

    if (avatarDataUrl) {
      try {
        const saved = saveBase64AvatarImage(avatarDataUrl, avatarFileName);
        if (saved) {
          deleteLocalUpload(store.admin.avatarUrl, '/uploads/avatars/');
          nextAvatarUrl = saved;
        }
      } catch (err) {
        res.status(422).json({
          error: err instanceof Error ? err.message : 'Invalid avatar upload.',
        });
        return;
      }
    }

    store.admin.name = normalizeCredentialInput(name);
    store.admin.email = normalizeCredentialInput(email).toLowerCase();
    store.admin.phone = String(phone).trim();
    store.admin.avatarUrl = nextAvatarUrl;

    writeStore(store);
    res.json({
      admin: toPublicAdmin(store.admin),
      message: 'Admin profile updated successfully.',
    });
  });

  app.put('/api/admin/password', requireAdmin, (req, res) => {
    const store = readStore();
    const {
      currentPassword = '',
      newPassword = '',
      confirmPassword = '',
    } = req.body as {
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    };

    const validationError = validatePasswordChangeInput({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (validationError) {
      res.status(422).json({ error: validationError });
      return;
    }

    if (!verifyPassword(normalizeCredentialInput(currentPassword), store.admin.passwordHash)) {
      res.status(422).json({ error: 'Current password is incorrect.' });
      return;
    }

    store.admin.passwordHash = hashPassword(normalizeCredentialInput(newPassword));
    writeStore(store);
    res.json({ message: 'Admin password changed successfully.' });
  });

  app.put('/api/admin/store-settings', requireAdmin, (req, res) => {
    const store = readStore();
    const {
      storeName = '',
      tagline = '',
      location = '',
      contactPhone = '',
      deliveryInsideKhulna,
      deliveryOutsideKhulna,
      heroHeadline = '',
      heroSubtext = '',
    } = req.body as Partial<StoreSettings>;

    const insideFee = Number(deliveryInsideKhulna);
    const outsideFee = Number(deliveryOutsideKhulna);

    const validationError = validateStoreSettingsInput({
      storeName: String(storeName),
      deliveryInsideKhulna: insideFee,
      deliveryOutsideKhulna: outsideFee,
    });
    if (validationError) {
      res.status(422).json({ error: validationError });
      return;
    }

    store.settings = {
      storeName: String(storeName).trim(),
      tagline: String(tagline).trim() || DEFAULT_SETTINGS.tagline,
      location: String(location).trim() || DEFAULT_SETTINGS.location,
      contactPhone: String(contactPhone).trim() || DEFAULT_SETTINGS.contactPhone,
      deliveryInsideKhulna: Math.round(insideFee),
      deliveryOutsideKhulna: Math.round(outsideFee),
      heroHeadline: String(heroHeadline).trim() || DEFAULT_SETTINGS.heroHeadline,
      heroSubtext: String(heroSubtext).trim() || DEFAULT_SETTINGS.heroSubtext,
    };

    writeStore(store);
    res.json({
      settings: store.settings,
      message: 'Store settings updated successfully.',
    });
  });

  // Backwards-compatible credentials endpoint
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const store = readStore();
    const {
      email = '',
      currentPassword = '',
      newPassword = '',
      confirmPassword = '',
    } = req.body as {
      email?: string;
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    };

    const validationError = validateAdminSettingsInput({
      email,
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (validationError) {
      res.status(422).json({ error: validationError });
      return;
    }

    const cleanedCurrent = normalizeCredentialInput(currentPassword);
    if (!verifyPassword(cleanedCurrent, store.admin.passwordHash)) {
      res.status(422).json({ error: 'Current password is incorrect.' });
      return;
    }

    store.admin.email = normalizeCredentialInput(email).toLowerCase();
    const cleanedNew = normalizeCredentialInput(newPassword);
    if (cleanedNew) {
      store.admin.passwordHash = hashPassword(cleanedNew);
    }

    writeStore(store);
    res.json({
      email: store.admin.email,
      admin: toPublicAdmin(store.admin),
      message: 'Admin login credentials updated successfully.',
    });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const store = readStore();
    const {
      name = '',
      category = 'Gift Boxes',
      price,
      description = '',
      whatsInside = '',
      imageUrl = '',
      imageDataUrl = '',
      imageFileName = '',
    } = req.body as {
      name?: string;
      category?: HamperCategory;
      price?: number | string;
      description?: string;
      whatsInside?: string | string[];
      imageUrl?: string;
      imageDataUrl?: string;
      imageFileName?: string;
    };

    const trimmedName = String(name).trim();
    const parsedPrice = Number(price);
    const trimmedDesc = String(description).trim();
    const validCategories: HamperCategory[] = [
      'Tea & Coffee',
      'Cookies & Sweets',
      'Honey & Mugs',
      'Gift Boxes',
    ];

    if (trimmedName.length < 2) {
      res.status(422).json({ error: 'Product name must be at least 2 characters.' });
      return;
    }
    if (!validCategories.includes(category)) {
      res.status(422).json({ error: 'Please choose a valid hamper category.' });
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 50) {
      res.status(422).json({ error: 'Please enter a valid price in BDT (min ৳50).' });
      return;
    }
    if (trimmedDesc.length < 10) {
      res.status(422).json({ error: 'Please enter a brief hamper description.' });
      return;
    }

    let resolvedImage = String(imageUrl).trim();
    if (imageDataUrl) {
      try {
        const savedPath = saveBase64ProductImage(imageDataUrl, imageFileName);
        if (savedPath) {
          resolvedImage = savedPath;
        }
      } catch (err) {
        res.status(422).json({
          error: err instanceof Error ? err.message : 'Invalid image upload.',
        });
        return;
      }
    }

    if (!resolvedImage) {
      resolvedImage = '/src/assets/images/hamper_royal_cha_cookies_1797535284007.jpg';
    }

    const insideList = Array.isArray(whatsInside)
      ? whatsInside.map((s) => String(s).trim()).filter(Boolean)
      : parseWhatsInside(String(whatsInside));

    const id = store.nextProductId;
    const newProduct: Product = {
      id,
      name: trimmedName,
      slug: `${slugify(trimmedName)}-${id}`,
      category,
      price: Math.round(parsedPrice),
      description: trimmedDesc,
      whatsInside:
        insideList.length > 0 ? insideList : ['Curated Gift Box', 'Ribbon Wrapping'],
      imageUrl: resolvedImage,
      createdAt: new Date().toISOString(),
    };

    store.products.unshift(newProduct);
    store.nextProductId += 1;
    writeStore(store);

    res.status(201).json({ product: newProduct });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const store = readStore();
    const id = Number(req.params.id);
    const product = store.products.find((p) => p.id === id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const {
      name = '',
      category = product.category,
      price,
      description = '',
      whatsInside = '',
      imageUrl = '',
      imageDataUrl = '',
      imageFileName = '',
    } = req.body as {
      name?: string;
      category?: HamperCategory;
      price?: number | string;
      description?: string;
      whatsInside?: string | string[];
      imageUrl?: string;
      imageDataUrl?: string;
      imageFileName?: string;
    };

    const trimmedName = String(name).trim();
    const parsedPrice = Number(price);
    const trimmedDesc = String(description).trim();
    const validCategories: HamperCategory[] = [
      'Tea & Coffee',
      'Cookies & Sweets',
      'Honey & Mugs',
      'Gift Boxes',
    ];

    if (trimmedName.length < 2) {
      res.status(422).json({ error: 'Product name must be at least 2 characters.' });
      return;
    }
    if (!validCategories.includes(category)) {
      res.status(422).json({ error: 'Please choose a valid hamper category.' });
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 50) {
      res.status(422).json({ error: 'Please enter a valid price in BDT (min ৳50).' });
      return;
    }
    if (trimmedDesc.length < 10) {
      res.status(422).json({ error: 'Please enter a brief hamper description.' });
      return;
    }

    let resolvedImage = String(imageUrl).trim() || product.imageUrl;
    if (imageDataUrl) {
      try {
        const savedPath = saveBase64ProductImage(imageDataUrl, imageFileName);
        if (savedPath) {
          resolvedImage = savedPath;
        }
      } catch (err) {
        res.status(422).json({
          error: err instanceof Error ? err.message : 'Invalid image upload.',
        });
        return;
      }
    }

    const insideList = Array.isArray(whatsInside)
      ? whatsInside.map((s) => String(s).trim()).filter(Boolean)
      : parseWhatsInside(String(whatsInside));

    product.name = trimmedName;
    product.slug = `${slugify(trimmedName)}-${product.id}`;
    product.category = category;
    product.price = Math.round(parsedPrice);
    product.description = trimmedDesc;
    product.whatsInside =
      insideList.length > 0 ? insideList : product.whatsInside;
    product.imageUrl = resolvedImage;

    writeStore(store);
    res.json({ product });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const store = readStore();
    const id = Number(req.params.id);
    const exists = store.products.some((p) => p.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    store.products = store.products.filter((p) => p.id !== id);
    writeStore(store);
    res.json({ deletedId: id });
  });

  app.patch('/api/admin/products/:id/featured', requireAdmin, (req, res) => {
    const store = readStore();
    const id = Number(req.params.id);
    const target = store.products.find((p) => p.id === id);
    if (!target) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    store.products = store.products.map((p) => ({
      ...p,
      featured: p.id === id,
    }));
    writeStore(store);
    res.json({ products: store.products });
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const store = readStore();
    const id = Number(req.params.id);
    const order = store.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const requestedStatus = (req.body as { status?: OrderStatus })?.status;
    if (requestedStatus === 'Pending' || requestedStatus === 'Completed') {
      order.status = requestedStatus;
    } else {
      order.status = order.status === 'Pending' ? 'Completed' : 'Pending';
    }

    writeStore(store);
    res.json({ order });
  });

  app.delete('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const store = readStore();
    const id = Number(req.params.id);
    const exists = store.orders.some((o) => o.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    store.orders = store.orders.filter((o) => o.id !== id);
    writeStore(store);
    res.json({ deletedId: id });
  });

  // Vite / Static Frontend Serving
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(ROOT_DIR, 'dist'));
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rabbi's Garden server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
