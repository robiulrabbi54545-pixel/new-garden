export const HAMPER_CATEGORIES = [
  'All Hampers',
  'Tea & Coffee',
  'Cookies & Sweets',
  'Honey & Mugs',
  'Gift Boxes',
] as const;

export type HamperCategory = Exclude<(typeof HAMPER_CATEGORIES)[number], 'All Hampers'>;
export type CategoryFilter = (typeof HAMPER_CATEGORIES)[number];

export type DeliveryArea = 'Inside Khulna' | 'Outside Khulna';
export type OrderStatus = 'Pending' | 'Completed';

export interface Product {
  id: number;
  name: string;
  slug: string;
  category: HamperCategory;
  price: number;
  description: string;
  whatsInside: string[];
  imageUrl: string;
  featured?: boolean;
  isActive?: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: number;
  name: string;
  category: HamperCategory;
  price: number;
  imageUrl: string;
  quantity: number;
}

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  deliveryArea: DeliveryArea;
  address: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface CheckoutInput {
  customerName: string;
  phone: string;
  deliveryArea: DeliveryArea;
  address: string;
}

export interface AdminProfile {
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  location: string;
  contactPhone: string;
  deliveryInsideKhulna: number;
  deliveryOutsideKhulna: number;
  heroHeadline: string;
  heroSubtext: string;
}

