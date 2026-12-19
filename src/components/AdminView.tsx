import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Package,
  PackagePlus,
  Pencil,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import {
  countActiveHampers,
  formatBDT,
  normalizeCredentialInput,
  validateAdminProfileInput,
  validatePasswordChangeInput,
  validateStoreSettingsInput,
} from '../lib/storeLogic';
import {
  HAMPER_CATEGORIES,
  type AdminProfile,
  type HamperCategory,
  type Order,
  type Product,
  type StoreSettings,
} from '../types';
import { HamperImage } from './HamperImage';

interface AdminViewProps {
  onStoreChanged: () => void;
  onBackToStore: () => void;
}

type AdminTab = 'orders' | 'products' | 'profile' | 'store';

const PRODUCT_CATEGORIES = HAMPER_CATEGORIES.filter(
  (c): c is HamperCategory => c !== 'All Hampers'
);

const ADMIN_TOKEN_KEY = 'rg_admin_token';

function getAdminHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  try {
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore storage errors
  }
  return headers;
}

export function AdminView({ onStoreChanged, onBackToStore }: AdminViewProps) {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard data
  const [adminProfile, setAdminProfile] = useState<AdminProfile>({
    name: "Rabbi's Garden Admin",
    email: 'admin@rabbisgarden.com',
    phone: '',
    avatarUrl: '',
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [flashMessage, setFlashMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Order filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | 'Pending' | 'Completed'>('All');

  // Product search + Add/Edit form
  const [productSearch, setProductSearch] = useState('');
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<HamperCategory>('Gift Boxes');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodWhatsInside, setProdWhatsInside] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodImageDataUrl, setProdImageDataUrl] = useState('');
  const [prodImageFileName, setProdImageFileName] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);

  // Profile form state
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAvatarUrl, setProfileAvatarUrl] = useState('');
  const [profileAvatarDataUrl, setProfileAvatarDataUrl] = useState('');
  const [profileAvatarFileName, setProfileAvatarFileName] = useState('');
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Store settings form state
  const [storeForm, setStoreForm] = useState<StoreSettings>({
    storeName: "Rabbi's Garden",
    tagline: 'Handcrafted Cha, Coffee & Sweet Gift Hampers',
    location: 'Khulna, Bangladesh',
    contactPhone: '+880 1700-000000',
    deliveryInsideKhulna: 60,
    deliveryOutsideKhulna: 120,
    heroHeadline: 'Handcrafted Cha, Coffee & Sweet Hampers',
    heroSubtext: '',
  });
  const [savingStore, setSavingStore] = useState(false);

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdCategory('Gift Boxes');
    setProdPrice('');
    setProdDescription('');
    setProdWhatsInside('');
    setProdImageUrl('');
    setProdImageDataUrl('');
    setProdImageFileName('');
  };

  const applyProfileState = (admin: AdminProfile) => {
    setAdminProfile(admin);
    setProfileName(admin.name || '');
    setProfileEmail(admin.email || '');
    setProfilePhone(admin.phone || '');
    setProfileAvatarUrl(admin.avatarUrl || '');
    setProfileAvatarDataUrl('');
    setProfileAvatarFileName('');
    setRemoveAvatar(false);
  };

  const loadDashboard = async () => {
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: getAdminHeaders(),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as {
        admin?: AdminProfile;
        adminEmail?: string;
        settings?: StoreSettings;
        products: Product[];
        orders: Order[];
      };
      setProducts(data.products || []);
      setOrders(data.orders || []);
      if (data.admin) {
        applyProfileState(data.admin);
      } else if (data.adminEmail) {
        applyProfileState({
          name: "Rabbi's Garden Admin",
          email: data.adminEmail,
          phone: '',
          avatarUrl: '',
        });
      }
      if (data.settings) {
        setStoreForm(data.settings);
      }
      setAuthenticated(true);
    } catch {
      setFlashMessage({
        type: 'error',
        text: 'Could not load admin dashboard.',
      });
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/session', {
          headers: getAdminHeaders(),
        });
        const data = (await res.json()) as { authenticated: boolean };
        if (mounted && data.authenticated) {
          await loadDashboard();
        }
      } finally {
        if (mounted) setCheckingAuth(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizeCredentialInput(loginEmail),
          password: normalizeCredentialInput(loginPassword),
        }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setLoginError(data.error || 'Invalid admin credentials.');
        return;
      }
      if (data.token) {
        try {
          sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        } catch {
          // ignore storage errors
        }
      }
      setLoginPassword('');
      await loadDashboard();
    } catch {
      setLoginError('Unable to reach server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', {
      method: 'POST',
      headers: getAdminHeaders(),
    });
    try {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      // ignore storage errors
    }
    setAuthenticated(false);
    setProducts([]);
    setOrders([]);
    resetProductForm();
  };

  const readFileAsDataUrl = (
    file: File,
    onLoaded: (dataUrl: string) => void
  ) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProductFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setProdImageDataUrl('');
      setProdImageFileName('');
      return;
    }
    setProdImageFileName(file.name);
    readFileAsDataUrl(file, setProdImageDataUrl);
  };

  const handleAvatarFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setProfileAvatarDataUrl('');
      setProfileAvatarFileName('');
      return;
    }
    setRemoveAvatar(false);
    setProfileAvatarFileName(file.name);
    readFileAsDataUrl(file, setProfileAvatarDataUrl);
  };

  const startEditingProduct = (product: Product) => {
    setFlashMessage(null);
    setActiveTab('products');
    setEditingProductId(product.id);
    setProdName(product.name);
    setProdCategory(product.category);
    setProdPrice(String(product.price));
    setProdDescription(product.description);
    setProdWhatsInside(product.whatsInside.join(', '));
    setProdImageUrl(product.imageUrl);
    setProdImageDataUrl('');
    setProdImageFileName('');
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFlashMessage(null);
    setSavingProduct(true);
    try {
      const isEditing = editingProductId !== null;
      const endpoint = isEditing
        ? `/api/admin/products/${editingProductId}`
        : '/api/admin/products';
      const res = await fetch(endpoint, {
        method: isEditing ? 'PUT' : 'POST',
        headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          name: prodName,
          category: prodCategory,
          price: Number(prodPrice),
          description: prodDescription,
          whatsInside: prodWhatsInside,
          imageUrl: prodImageUrl,
          imageDataUrl: prodImageDataUrl,
          imageFileName: prodImageFileName,
        }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        setFlashMessage({ type: 'error', text: data.error || 'Could not save hamper.' });
        return;
      }
      resetProductForm();
      setFlashMessage({
        type: 'success',
        text: isEditing
          ? `Updated "${data.product.name}".`
          : `Added "${data.product.name}" to the storefront.`,
      });
      await loadDashboard();
      onStoreChanged();
    } catch {
      setFlashMessage({ type: 'error', text: 'Network error while saving hamper.' });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    setFlashMessage(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}/featured`, {
        method: 'PATCH',
        headers: getAdminHeaders(),
      });
      const data = (await res.json()) as { products?: Product[]; error?: string };
      if (!res.ok || !data.products) {
        setFlashMessage({ type: 'error', text: data.error || 'Could not update featured hamper.' });
        return;
      }
      setProducts(data.products);
      setFlashMessage({
        type: 'success',
        text: `"${product.name}" is now featured on the storefront hero banner.`,
      });
      onStoreChanged();
    } catch {
      setFlashMessage({ type: 'error', text: 'Network error updating featured hamper.' });
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    setFlashMessage(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
        headers: getAdminHeaders(),
      });
      if (!res.ok) {
        setFlashMessage({ type: 'error', text: 'Could not delete hamper.' });
        return;
      }
      if (editingProductId === product.id) resetProductForm();
      setFlashMessage({ type: 'success', text: `Deleted "${product.name}".` });
      await loadDashboard();
      onStoreChanged();
    } catch {
      setFlashMessage({ type: 'error', text: 'Failed to delete hamper.' });
    }
  };

  const handleToggleOrderStatus = async (order: Order) => {
    setFlashMessage(null);
    const nextStatus = order.status === 'Pending' ? 'Completed' : 'Pending';
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/status`, {
        method: 'PATCH',
        headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setFlashMessage({ type: 'error', text: data.error || 'Could not update order status.' });
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === order.id ? data.order! : o)));
      setFlashMessage({
        type: 'success',
        text: `Order ${order.orderNumber} marked as ${data.order.status}.`,
      });
    } catch {
      setFlashMessage({ type: 'error', text: 'Network error updating order status.' });
    }
  };

  const handleDeleteOrder = async (order: Order) => {
    setFlashMessage(null);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'DELETE',
        headers: getAdminHeaders(),
      });
      if (!res.ok) {
        setFlashMessage({ type: 'error', text: 'Could not delete order.' });
        return;
      }
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      setFlashMessage({ type: 'success', text: `Order ${order.orderNumber} removed.` });
    } catch {
      setFlashMessage({ type: 'error', text: 'Network error deleting order.' });
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setFlashMessage(null);
    const err = validateAdminProfileInput({
      name: profileName,
      email: profileEmail,
      phone: profilePhone,
    });
    if (err) {
      setFlashMessage({ type: 'error', text: err });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          name: profileName,
          email: profileEmail,
          phone: profilePhone,
          avatarUrl: profileAvatarUrl,
          avatarDataUrl: profileAvatarDataUrl,
          avatarFileName: profileAvatarFileName,
          removeAvatar,
        }),
      });
      const data = (await res.json()) as {
        admin?: AdminProfile;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.admin) {
        setFlashMessage({ type: 'error', text: data.error || 'Could not update profile.' });
        return;
      }
      applyProfileState(data.admin);
      setFlashMessage({
        type: 'success',
        text: data.message || 'Admin profile updated successfully.',
      });
    } catch {
      setFlashMessage({ type: 'error', text: 'Network error saving profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: FormEvent) => {
    e.preventDefault();
    setFlashMessage(null);
    const err = validatePasswordChangeInput({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (err) {
      setFlashMessage({ type: 'error', text: err });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch('/api/admin/password', {
        method: 'PUT',
        headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFlashMessage({ type: 'error', text: data.error || 'Could not change password.' });
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFlashMessage({
        type: 'success',
        text: data.message || 'Password updated successfully.',
      });
    } catch {
      setFlashMessage({ type: 'error', text: 'Network error updating password.' });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSaveStoreSettings = async (e: FormEvent) => {
    e.preventDefault();
    setFlashMessage(null);
    const err = validateStoreSettingsInput({
      storeName: storeForm.storeName,
      deliveryInsideKhulna: Number(storeForm.deliveryInsideKhulna),
      deliveryOutsideKhulna: Number(storeForm.deliveryOutsideKhulna),
    });
    if (err) {
      setFlashMessage({ type: 'error', text: err });
      return;
    }

    setSavingStore(true);
    try {
      const res = await fetch('/api/admin/store-settings', {
        method: 'PUT',
        headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          ...storeForm,
          deliveryInsideKhulna: Number(storeForm.deliveryInsideKhulna),
          deliveryOutsideKhulna: Number(storeForm.deliveryOutsideKhulna),
        }),
      });
      const data = (await res.json()) as {
        settings?: StoreSettings;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        setFlashMessage({ type: 'error', text: data.error || 'Could not update store settings.' });
        return;
      }
      setStoreForm(data.settings);
      setFlashMessage({
        type: 'success',
        text: data.message || 'Store settings updated successfully.',
      });
      onStoreChanged();
    } catch {
      setFlashMessage({ type: 'error', text: 'Network error saving store settings.' });
    } finally {
      setSavingStore(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderStatusFilter !== 'All' && order.status !== orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      return [order.orderNumber, order.customerName, order.phone, order.address]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.name, p.slug, p.category, p.description, ...(p.whatsInside || [])]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [products, productSearch]);

  if (checkingAuth) {
    return (
      <main className="max-w-md mx-auto px-4 pt-16 pb-20 text-center text-sm text-[#A3B1A4]">
        Verifying admin session...
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="max-w-md mx-auto px-4 sm:px-6 pt-12 pb-20">
        <section className="glass-panel rounded-3xl p-7 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/[0.12] flex items-center justify-center mx-auto text-[#C4D1B8]">
              <ShieldCheck className="w-6 h-6" strokeWidth={1.75} />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#F2F5EE]">
              Admin Panel Login
            </h1>
            <p className="text-sm text-[#A3B1A4]">
              Sign in with your Rabbi&apos;s Garden administrator credentials.
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200"
            >
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-medium text-[#C4D1B8]">
                Admin Email or Username
              </label>
              <input
                id="admin-email"
                type="text"
                autoComplete="username"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@rabbisgarden.com"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] placeholder-[#A3B1A4]/60 focus:outline-none focus:border-[#C4D1B8]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-medium text-[#C4D1B8]">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-4 pr-11 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] placeholder-[#A3B1A4]/60 focus:outline-none focus:border-[#C4D1B8]"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#A3B1A4] hover:text-[#F2F5EE] cursor-pointer"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="sage-btn w-full py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="text-center">
            <button
              type="button"
              onClick={onBackToStore}
              className="text-xs text-[#A3B1A4] hover:text-[#F2F5EE] underline underline-offset-4 cursor-pointer"
            >
              Return to Storefront
            </button>
          </div>
        </section>
      </main>
    );
  }

  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const completedOrders = orders.filter((o) => o.status === 'Completed');
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const completedRevenue = completedOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const avatarPreview = removeAvatar ? '' : profileAvatarDataUrl || profileAvatarUrl;

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof ShoppingBag }> = [
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'profile', label: 'Profile & Password', icon: User },
    { id: 'store', label: 'Store Settings', icon: Settings },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-16 space-y-7">
      {/* Header with Admin Avatar & Identity */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl overflow-hidden bg-white/[0.08] border border-white/[0.16] flex items-center justify-center shrink-0">
            {adminProfile.avatarUrl ? (
              <img
                src={adminProfile.avatarUrl}
                alt={adminProfile.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-display text-lg font-semibold text-[#C4D1B8]">
                {(adminProfile.name || 'A').charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.14em] text-[#C4D1B8] truncate">
              {adminProfile.email}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2F5EE] truncate">
              {adminProfile.name}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToStore}
            className="px-4 py-2 rounded-full glass-panel text-xs font-medium text-[#F2F5EE] hover:border-[#C4D1B8]/40 cursor-pointer whitespace-nowrap"
          >
            View Storefront
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/[0.14] text-xs font-medium text-[#A3B1A4] hover:text-[#F2F5EE] hover:bg-white/[0.06] cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav
        role="tablist"
        aria-label="Admin sections"
        className="flex flex-wrap items-center gap-2 border-b border-white/[0.10] pb-3"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setFlashMessage(null);
                setActiveTab(tab.id);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#C4D1B8] text-[#132218]'
                  : 'text-[#A3B1A4] hover:text-[#F2F5EE] hover:bg-white/[0.06]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Summary Metrics */}
      <section aria-label="Store metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs text-[#A3B1A4]">Total Sales (All Orders)</p>
          <p className="font-display text-2xl sm:text-3xl font-semibold text-[#F2F5EE] tabular-nums mt-1">
            {formatBDT(totalRevenue)}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs text-[#A3B1A4]">Collected Revenue</p>
          <p className="font-display text-2xl sm:text-3xl font-semibold text-[#D5E0CB] tabular-nums mt-1">
            {formatBDT(completedRevenue)}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs text-[#A3B1A4]">Pending Orders</p>
          <p className="font-display text-2xl sm:text-3xl font-semibold text-amber-200 tabular-nums mt-1">
            {pendingCount}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs text-[#A3B1A4]">Active Hampers</p>
          <p className="font-display text-2xl sm:text-3xl font-semibold text-[#F2F5EE] tabular-nums mt-1">
            {countActiveHampers(products)}
          </p>
        </div>
      </section>

      {flashMessage && (
        <div
          role="status"
          className={`p-4 rounded-2xl border text-sm ${
            flashMessage.type === 'success'
              ? 'bg-[#C4D1B8]/15 border-[#C4D1B8]/40 text-[#F2F5EE]'
              : 'bg-red-950/60 border-red-400/40 text-red-200'
          }`}
        >
          {flashMessage.text}
        </div>
      )}

      {/* TAB 1: ORDERS */}
      {activeTab === 'orders' && (
        <section aria-label="Customer Orders" className="glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F2F5EE]">
              Customer Orders
            </h2>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#A3B1A4] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order #, name, phone..."
                  className="pl-9 pr-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.12] text-xs text-[#F2F5EE] placeholder-[#A3B1A4]/70 focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              {(['All', 'Pending', 'Completed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setOrderStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    orderStatusFilter === status
                      ? 'bg-[#C4D1B8]/20 border-[#C4D1B8]/60 text-[#F2F5EE]'
                      : 'border-white/[0.10] text-[#A3B1A4] hover:text-[#F2F5EE]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <p className="text-sm text-[#A3B1A4] py-6 text-center">
              No matching customer orders found.
            </p>
          ) : (
            <div className="divide-y divide-white/[0.08]">
              {filteredOrders.map((order) => (
                <article
                  key={order.id}
                  data-testid={`order-row-${order.id}`}
                  className="py-4 first:pt-1 last:pb-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="text-sm font-semibold text-[#F2F5EE] tabular-nums">
                        {order.orderNumber}
                      </span>
                      <span aria-hidden="true" className="text-[#A3B1A4]">·</span>
                      <span className="text-sm font-medium text-[#F2F5EE]">
                        {order.customerName}
                      </span>
                      <span aria-hidden="true" className="text-[#A3B1A4]">·</span>
                      <span className="text-xs text-[#A3B1A4] tabular-nums">
                        {order.phone}
                      </span>
                    </div>
                    <p className="text-xs text-[#A3B1A4]">
                      {order.deliveryArea} — {order.address}
                    </p>
                    <p className="text-xs text-[#D5E0CB]">
                      {order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 shrink-0">
                    <div className="text-left lg:text-right mr-1">
                      <p className="text-[11px] text-[#A3B1A4]">Total (COD)</p>
                      <p className="text-base font-semibold text-[#F2F5EE] tabular-nums">
                        {formatBDT(order.total)}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border ${
                        order.status === 'Completed'
                          ? 'bg-[#C4D1B8]/18 border-[#C4D1B8]/40 text-[#D5E0CB]'
                          : 'bg-amber-950/40 border-amber-400/35 text-amber-200'
                      }`}
                    >
                      {order.status === 'Completed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span>{order.status}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggleOrderStatus(order)}
                      aria-label={`Toggle status for order ${order.orderNumber}`}
                      className="px-3.5 py-2 rounded-full border border-white/[0.16] text-xs font-medium text-[#F2F5EE] hover:bg-white/[0.08] cursor-pointer whitespace-nowrap"
                    >
                      {order.status === 'Pending' ? 'Mark Completed' : 'Mark Pending'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(order)}
                      aria-label={`Delete order ${order.orderNumber}`}
                      className="p-2 rounded-full border border-white/[0.12] text-[#A3B1A4] hover:text-red-300 hover:border-red-400/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section
            aria-label={editingProductId ? 'Edit Gift Hamper' : 'Add New Hamper'}
            className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {editingProductId ? (
                  <Pencil className="w-5 h-5 text-[#C4D1B8]" />
                ) : (
                  <PackagePlus className="w-5 h-5 text-[#C4D1B8]" />
                )}
                <h2 className="font-display text-xl font-semibold text-[#F2F5EE]">
                  {editingProductId ? 'Edit Gift Hamper' : 'Add New Hamper'}
                </h2>
              </div>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs text-[#A3B1A4] hover:text-[#F2F5EE] underline underline-offset-4 cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="product-name" className="block text-xs font-medium text-[#C4D1B8]">
                  Hamper Name
                </label>
                <input
                  id="product-name"
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. Rupsha Sunset Cha Box"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] placeholder-[#A3B1A4]/60 focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="product-category" className="block text-xs font-medium text-[#C4D1B8]">
                    Category
                  </label>
                  <select
                    id="product-category"
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as HamperCategory)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#182A1E] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="product-price" className="block text-xs font-medium text-[#C4D1B8]">
                    Price (BDT ৳)
                  </label>
                  <input
                    id="product-price"
                    type="number"
                    min={50}
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="1250"
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] placeholder-[#A3B1A4]/60 focus:outline-none focus:border-[#C4D1B8] tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="product-description" className="block text-xs font-medium text-[#C4D1B8]">
                  Description
                </label>
                <textarea
                  id="product-description"
                  rows={3}
                  required
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  placeholder="Describe the tea, coffee, sweets, and presentation box..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] placeholder-[#A3B1A4]/60 focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="product-inside" className="block text-xs font-medium text-[#C4D1B8]">
                  What&apos;s Inside (comma separated)
                </label>
                <input
                  id="product-inside"
                  type="text"
                  value={prodWhatsInside}
                  onChange={(e) => setProdWhatsInside(e.target.value)}
                  placeholder="Sylhet Tea Tin, Almond Cookies, Sage Ceramic Mug"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] placeholder-[#A3B1A4]/60 focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="product-image-file" className="block text-xs font-medium text-[#C4D1B8]">
                  Upload Photo
                </label>
                <label
                  htmlFor="product-image-file"
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/[0.05] border border-dashed border-white/[0.22] text-xs text-[#A3B1A4] hover:border-[#C4D1B8]/50 cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#C4D1B8]" />
                  <span className="truncate">{prodImageFileName || 'Choose JPG, PNG, or WEBP image'}</span>
                </label>
                <input
                  id="product-image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleProductFileChange}
                  className="sr-only"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="product-image-url" className="block text-xs font-medium text-[#C4D1B8]">
                  Or Image URL (optional)
                </label>
                <input
                  id="product-image-url"
                  type="text"
                  value={prodImageUrl}
                  onChange={(e) => setProdImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] placeholder-[#A3B1A4]/60 focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="sage-btn w-full py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingProduct
                  ? 'Saving Hamper...'
                  : editingProductId
                    ? 'Save Hamper Changes'
                    : 'Add Gift Hamper'}
              </button>
            </form>
          </section>

          <section aria-label="Current Gift Hampers" className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-[#F2F5EE]">Manage Products</h2>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#A3B1A4] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Filter hampers..."
                  className="pl-9 pr-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.12] text-xs text-[#F2F5EE] placeholder-[#A3B1A4]/70 focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <p className="text-sm text-[#A3B1A4] py-4">No matching hampers found.</p>
            ) : (
              <div className="divide-y divide-white/[0.08]">
                {filteredProducts.map((product) => (
                  <article key={product.id} className="py-3.5 first:pt-1 last:pb-1 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#101D14] shrink-0">
                      <HamperImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-base font-semibold text-[#F2F5EE] truncate">
                        {product.name}
                      </h3>
                      <p className="text-xs text-[#A3B1A4]">
                        {product.category}
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#D5E0CB] font-medium tabular-nums">
                          {formatBDT(product.price)}
                        </span>
                        {product.featured && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-amber-200">Featured</span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(product)}
                        aria-label={`Set ${product.name} as featured`}
                        title="Feature on homepage hero"
                        className={`p-2 rounded-full border transition-colors cursor-pointer ${
                          product.featured
                            ? 'bg-amber-950/50 border-amber-300/50 text-amber-200'
                            : 'border-white/[0.12] text-[#A3B1A4] hover:text-amber-200'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" fill={product.featured ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditingProduct(product)}
                        aria-label={`Edit ${product.name}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-white/[0.14] text-xs text-[#F2F5EE] hover:bg-white/[0.08] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product)}
                        aria-label={`Delete ${product.name}`}
                        className="p-2 rounded-full border border-white/[0.12] text-[#A3B1A4] hover:text-red-300 hover:border-red-400/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: PROFILE & PASSWORD */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Admin Profile Form */}
          <section aria-label="Admin Profile" className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#C4D1B8]/15 text-[#C4D1B8] flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-[#F2F5EE]">
                  Admin Profile
                </h2>
                <p className="text-xs text-[#A3B1A4]">
                  Update your name, email, phone number, and profile photo.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="flex items-center gap-4 pb-3 border-b border-white/[0.08]">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white/[0.07] border border-white/[0.14] flex items-center justify-center shrink-0">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Admin avatar preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-2xl font-semibold text-[#C4D1B8]">
                      {(profileName || 'A').charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="admin-avatar-file"
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/[0.16] text-xs font-medium text-[#F2F5EE] hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#C4D1B8]" />
                    <span>{profileAvatarFileName ? 'Change Photo' : 'Upload Photo'}</span>
                  </label>
                  <input
                    id="admin-avatar-file"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileChange}
                    className="sr-only"
                  />
                  {avatarPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setRemoveAvatar(true);
                        setProfileAvatarDataUrl('');
                        setProfileAvatarFileName('');
                        setProfileAvatarUrl('');
                      }}
                      className="block text-xs text-red-300 hover:underline cursor-pointer"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-name" className="block text-xs font-medium text-[#C4D1B8]">
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-email" className="block text-xs font-medium text-[#C4D1B8]">
                  Admin Email / Login Username
                </label>
                <input
                  id="profile-email"
                  type="text"
                  required
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  placeholder="admin@rabbisgarden.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-phone" className="block text-xs font-medium text-[#C4D1B8]">
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  placeholder="+880 1700-000000"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8] tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-avatar-url" className="block text-xs font-medium text-[#C4D1B8]">
                  Or Photo URL (optional)
                </label>
                <input
                  id="profile-avatar-url"
                  type="text"
                  value={profileAvatarUrl}
                  onChange={(e) => {
                    setRemoveAvatar(false);
                    setProfileAvatarUrl(e.target.value);
                  }}
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="sage-btn px-7 py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingProfile ? 'Saving Profile...' : 'Save Profile Changes'}
              </button>
            </form>
          </section>

          {/* Change Password Form */}
          <section aria-label="Change Password" className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#C4D1B8]/15 text-[#C4D1B8] flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#F2F5EE]">
                    Change Password
                  </h2>
                  <p className="text-xs text-[#A3B1A4]">
                    Verify your current password to set a new one securely.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswords((p) => !p)}
                aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                className="p-2 rounded-full border border-white/[0.12] text-[#A3B1A4] hover:text-[#F2F5EE] cursor-pointer"
              >
                {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <form onSubmit={handleSavePassword} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="pw-current" className="block text-xs font-medium text-[#C4D1B8]">
                  Current Password
                </label>
                <input
                  id="pw-current"
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pw-new" className="block text-xs font-medium text-[#C4D1B8]">
                  New Password
                </label>
                <input
                  id="pw-new"
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 12 characters"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pw-confirm" className="block text-xs font-medium text-[#C4D1B8]">
                  Confirm New Password
                </label>
                <input
                  id="pw-confirm"
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="sage-btn px-7 py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingPassword ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 4: STORE SETTINGS */}
      {activeTab === 'store' && (
        <section aria-label="Store Settings" className="max-w-3xl glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#C4D1B8]/15 text-[#C4D1B8] flex items-center justify-center shrink-0">
              <Settings className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F2F5EE]">
                Storefront &amp; Delivery Settings
              </h2>
              <p className="text-xs text-[#A3B1A4]">
                Changes apply immediately to your live storefront, cart checkout, and footer.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveStoreSettings} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="store-name" className="block text-xs font-medium text-[#C4D1B8]">
                  Store Name
                </label>
                <input
                  id="store-name"
                  type="text"
                  required
                  value={storeForm.storeName}
                  onChange={(e) => setStoreForm({ ...storeForm, storeName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="store-phone" className="block text-xs font-medium text-[#C4D1B8]">
                  Contact Phone
                </label>
                <input
                  id="store-phone"
                  type="text"
                  value={storeForm.contactPhone}
                  onChange={(e) => setStoreForm({ ...storeForm, contactPhone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="store-tagline" className="block text-xs font-medium text-[#C4D1B8]">
                  Tagline
                </label>
                <input
                  id="store-tagline"
                  type="text"
                  value={storeForm.tagline}
                  onChange={(e) => setStoreForm({ ...storeForm, tagline: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="store-location" className="block text-xs font-medium text-[#C4D1B8]">
                  Store Location
                </label>
                <input
                  id="store-location"
                  type="text"
                  value={storeForm.location}
                  onChange={(e) => setStoreForm({ ...storeForm, location: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.08]">
              <div className="space-y-1.5">
                <label htmlFor="store-fee-inside" className="block text-xs font-medium text-[#C4D1B8]">
                  Delivery Charge — Inside Khulna (৳)
                </label>
                <input
                  id="store-fee-inside"
                  type="number"
                  min={0}
                  required
                  value={storeForm.deliveryInsideKhulna}
                  onChange={(e) =>
                    setStoreForm({ ...storeForm, deliveryInsideKhulna: Number(e.target.value) })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] tabular-nums focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="store-fee-outside" className="block text-xs font-medium text-[#C4D1B8]">
                  Delivery Charge — Outside Khulna (৳)
                </label>
                <input
                  id="store-fee-outside"
                  type="number"
                  min={0}
                  required
                  value={storeForm.deliveryOutsideKhulna}
                  onChange={(e) =>
                    setStoreForm({ ...storeForm, deliveryOutsideKhulna: Number(e.target.value) })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] tabular-nums focus:outline-none focus:border-[#C4D1B8]"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-white/[0.08]">
              <label htmlFor="store-hero-headline" className="block text-xs font-medium text-[#C4D1B8]">
                Homepage Hero Headline
              </label>
              <input
                id="store-hero-headline"
                type="text"
                value={storeForm.heroHeadline}
                onChange={(e) => setStoreForm({ ...storeForm, heroHeadline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="store-hero-subtext" className="block text-xs font-medium text-[#C4D1B8]">
                Homepage Hero Subtext
              </label>
              <textarea
                id="store-hero-subtext"
                rows={3}
                value={storeForm.heroSubtext}
                onChange={(e) => setStoreForm({ ...storeForm, heroSubtext: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.14] text-sm text-[#F2F5EE] focus:outline-none focus:border-[#C4D1B8]"
              />
            </div>

            <button
              type="submit"
              disabled={savingStore}
              className="sage-btn px-7 py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {savingStore ? 'Saving Store Settings...' : 'Save Store Settings'}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
