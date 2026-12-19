<?php

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\Product;
use App\Models\StoreSetting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed initial Admin account safely WITHOUT overwriting existing records or exposing default passwords
        $seedEmail = strtolower(trim((string) config('admin.seed_email', '')));
        $seedName = trim((string) config('admin.seed_name', "Rabbi's Garden Admin"));
        $seedPhone = trim((string) config('admin.seed_phone', ''));
        $seedPassword = trim((string) config('admin.seed_password', ''));

        if (Admin::count() === 0) {
            if ($seedEmail !== '' && strlen($seedPassword) >= 12) {
                Admin::create([
                    'name' => $seedName !== '' ? $seedName : "Rabbi's Garden Admin",
                    'email' => $seedEmail,
                    'phone' => $seedPhone !== '' ? $seedPhone : null,
                    'password' => Hash::make($seedPassword),
                ]);
            } elseif (app()->environment('production')) {
                $this->command?->warn(
                    'Skipping admin seed in production: set ADMIN_EMAIL and a strong ADMIN_PASSWORD (min 12 chars) in .env or run `php artisan admin:setup`.'
                );
            } else {
                $this->command?->warn(
                    'No admin account created. Set ADMIN_EMAIL and ADMIN_PASSWORD (min 12 chars) in .env or run `php artisan admin:setup`.'
                );
            }
        } else {
            $this->command?->info('Existing admin account preserved — DatabaseSeeder never overwrites admin credentials.');
        }

        // 2. Seed default Store Settings (non-destructive)
        StoreSetting::firstOrCreate([], [
            'store_name' => "Rabbi's Garden",
            'tagline' => 'Handcrafted Cha, Coffee & Sweet Gift Hampers',
            'location' => 'Khulna, Bangladesh',
            'contact_phone' => '+880 1700-000000',
            'delivery_inside_khulna' => 60,
            'delivery_outside_khulna' => 120,
            'hero_headline' => 'Handcrafted Cha, Coffee & Sweet Hampers',
            'hero_subtext' => 'Curated keepsake boxes blending single-origin Sylhet tea, dark Arabica coffee, raw Sundarban wildflower honey, ceramic mugs, and freshly baked cookies.',
        ]);

        // 3. Seed sample gift hampers with matching Unsplash photography
        $products = [
            [
                'name' => 'Royal Cha-Cookies Box',
                'slug' => 'royal-cha-cookies-box',
                'category' => 'Gift Boxes',
                'price' => 1250,
                'description' => 'Our signature Khulna hamper pairing single-origin Sylhet Orange Pekoe black tea with baked almond butter cookies, a sage ceramic mug, and a brushed brass tea spoon.',
                'whats_inside' => [
                    'Sylhet Orange Pekoe Tin (150g)',
                    'Almond Butter Cookies (200g)',
                    'Hand-Glazed Sage Ceramic Mug',
                    'Brushed Brass Tea Spoon',
                ],
                'image_path' => 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80',
                'is_featured' => true,
            ],
            [
                'name' => 'Sundarban Honey & Mug Set',
                'slug' => 'sundarban-honey-mug-set',
                'category' => 'Honey & Mugs',
                'price' => 1450,
                'description' => 'Raw wildflower honey sustainably harvested from the Sundarbans near Khulna, paired with two matte sage ceramic mugs and a beechwood honey dipper.',
                'whats_inside' => [
                    'Sundarban Raw Wildflower Honey (250g)',
                    'Pair of Matte Ceramic Tea Mugs',
                    'Beechwood Honey Dipper',
                    'Woven Jute Keepsake Box',
                ],
                'image_path' => 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=80',
                'is_featured' => false,
            ],
            [
                'name' => 'Khulna Evening Coffee Hamper',
                'slug' => 'khulna-evening-coffee-hamper',
                'category' => 'Tea & Coffee',
                'price' => 1650,
                'description' => 'Small-batch dark roasted Arabica coffee beans with a pour-over dripper, dark chocolate espresso biscuits, and an artisanal stone cup.',
                'whats_inside' => [
                    'Dark Arabica Whole Beans (200g)',
                    'Pour-Over Coffee Dripper',
                    'Dark Chocolate Espresso Biscuits',
                    'Artisanal Stoneware Cup',
                ],
                'image_path' => 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
                'is_featured' => false,
            ],
            [
                'name' => 'Festive Sweet & Tea Box',
                'slug' => 'festive-sweet-tea-box',
                'category' => 'Gift Boxes',
                'price' => 1500,
                'description' => 'Crafted for Eid, weddings, and family celebrations—featuring fragrant cardamom green tea, artisanal pistachio barfi, and caramelized cashew brittle.',
                'whats_inside' => [
                    'Cardamom Green Tea Caddy (120g)',
                    'Pistachio Barfi Sweets (250g)',
                    'Caramelized Cashew Brittle (180g)',
                    'Engraved Dessert Spoon',
                ],
                'image_path' => 'https://images.unsplash.com/photo-1563822249366-3efb23b8e0c9?auto=format&fit=crop&w=900&q=80',
                'is_featured' => false,
            ],
            [
                'name' => 'Artisan Cookie Assortment',
                'slug' => 'artisan-cookie-assortment',
                'category' => 'Cookies & Sweets',
                'price' => 850,
                'description' => 'Freshly baked in Khulna using cultured butter, roasted hazelnuts, green cardamom, and dark chocolate chunks inside a sage ribbon gift box.',
                'whats_inside' => [
                    'Roasted Hazelnut Shortbread',
                    'Cardamom Butter Cookies',
                    'Dark Chocolate Chunk Sables',
                    'Sage Ribbon Gift Box',
                ],
                'image_path' => 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=900&q=80',
                'is_featured' => false,
            ],
        ];

        foreach ($products as $item) {
            Product::updateOrCreate(['slug' => $item['slug']], $item);
        }
    }
}
