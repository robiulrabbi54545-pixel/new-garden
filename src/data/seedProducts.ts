import type { Order, Product } from '../types';

export const SEED_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Royal Cha-Cookies Box',
    slug: 'royal-cha-cookies-box',
    category: 'Gift Boxes',
    price: 1250,
    description:
      'Our signature Khulna gift box pairing single-origin Sylhet Orange Pekoe black tea with crisp almond butter cookies, a hand-glazed sage stoneware mug, and a brushed brass tea spoon.',
    whatsInside: [
      'Sylhet Orange Pekoe Tin (150g)',
      'Baked Almond Butter Cookies (200g)',
      'Hand-Glazed Sage Ceramic Mug',
      'Brushed Brass Tea Spoon',
    ],
    imageUrl: '/src/assets/images/hamper_royal_cha_cookies_1797535284007.jpg',
    featured: true,
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 2,
    name: 'Sundarban Honey & Mug Set',
    slug: 'sundarban-honey-mug-set',
    category: 'Honey & Mugs',
    price: 1450,
    description:
      'Harvested sustainably from the Sundarbans mangrove forest near Khulna, this raw wildflower honey arrives in a faceted glass jar with a pair of matte forest-sage mugs inside a woven jute keepsake box.',
    whatsInside: [
      'Sundarban Raw Wildflower Honey (250g)',
      'Pair of Matte Sage Ceramic Mugs',
      'Beechwood Honey Dipper',
      'Woven Jute Keepsake Box',
    ],
    imageUrl: '/src/assets/images/hamper_sundarban_honey_mug_1797535283475.jpg',
    featured: false,
    createdAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 3,
    name: 'Khulna Evening Coffee Hamper',
    slug: 'khulna-evening-coffee-hamper',
    category: 'Tea & Coffee',
    price: 1650,
    description:
      'Crafted for slow evenings along the Rupsha river. Includes small-batch dark roasted Arabica beans, a solid brass pour-over dripper, dark chocolate espresso biscuits, and an artisanal stone cup.',
    whatsInside: [
      'Dark Arabica Whole Beans (200g)',
      'Artisanal Brass Pour-Over Dripper',
      'Dark Chocolate Espresso Biscuits (150g)',
      'Charcoal Stoneware Cup & Guide',
    ],
    imageUrl: '/src/assets/images/hamper_khulna_evening_coffee_1797535284655.jpg',
    featured: false,
    createdAt: '2026-12-03T10:00:00.000Z',
  },
  {
    id: 4,
    name: 'Festive Sweet & Tea Box',
    slug: 'festive-sweet-tea-box',
    category: 'Gift Boxes',
    price: 1500,
    description:
      'Designed for Eid, weddings, and warm family gatherings. A stained moss-wood presentation box filled with fragrant cardamom green tea, pistachio barfi sweets, and caramelized cashew brittle.',
    whatsInside: [
      'Cardamom Leaf Green Tea Caddy (120g)',
      'Artisanal Pistachio Barfi (250g)',
      'Caramelized Cashew Brittle (180g)',
      'Engraved Golden Dessert Spoon',
    ],
    imageUrl: '/src/assets/images/hamper_festive_sweet_tea_1797535285531.jpg',
    featured: false,
    createdAt: '2026-12-04T10:00:00.000Z',
  },
  {
    id: 5,
    name: 'Botanical Jasmine & Teapot Set',
    slug: 'botanical-jasmine-teapot-set',
    category: 'Tea & Coffee',
    price: 1850,
    description:
      'A serene afternoon brew ritual featuring ceremonial green tea, sun-dried jasmine blossoms in an apothecary vial, a bamboo-handled stoneware teapot, and honey lemon shortbread.',
    whatsInside: [
      'Ceremonial Green Tea Caddy (100g)',
      'Dried Jasmine Blossoms Vial',
      'Bamboo-Handle Stoneware Teapot',
      'Honey Lemon Shortbread Cookies',
    ],
    imageUrl: '/src/assets/images/hamper_botanical_matcha_brew_1797535284167.jpg',
    featured: false,
    createdAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 6,
    name: 'Artisan Cookie Assortment',
    slug: 'artisan-cookie-assortment',
    category: 'Cookies & Sweets',
    price: 850,
    description:
      'Freshly baked in Khulna using cultured butter, roasted hazelnuts, crushed green cardamom, and 70% dark chocolate chunks—wrapped in a sage satin ribbon gift box.',
    whatsInside: [
      'Roasted Hazelnut Shortbread (8 pcs)',
      'Green Cardamom Butter Cookies (8 pcs)',
      'Dark Chocolate Chunk Sablés (8 pcs)',
      'Sage Ribbon Keepsake Box',
    ],
    imageUrl: '/src/assets/images/hamper_artisan_cookie_assortment_1797535284060.jpg',
    featured: false,
    createdAt: '2026-12-06T10:00:00.000Z',
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 1,
    orderNumber: 'RG-1041',
    customerName: 'Tahmidul Islam',
    phone: '01711223344',
    deliveryArea: 'Inside Khulna',
    address: 'House 22, Nirala Residential Area, Road 4, Khulna',
    items: [
      {
        productId: 1,
        name: 'Royal Cha-Cookies Box',
        price: 1250,
        quantity: 1,
      },
    ],
    subtotal: 1250,
    deliveryCharge: 60,
    total: 1310,
    status: 'Pending',
    createdAt: '2026-12-16T14:30:00.000Z',
  },
];
