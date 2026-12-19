# Rabbi's Garden — Laravel 11 Setup & Deployment Guide

## 1. Local Installation (Terminal Commands)

```bash
# 1. Create a fresh Laravel 11 project
composer create-project laravel/laravel rabbis-garden
cd rabbis-garden

# 2. Ensure SQLite database file exists (or configure MySQL in .env)
touch database/database.sqlite

# 3. Create uploads directory for product images
mkdir -p public/uploads/products

# 4. Copy the provided files from /laravel/ into your Laravel project, then migrate & seed:
php artisan migrate --seed
# Default Admin seeded in `admins` table:
# Email: admin@rabbisgarden.com
# Password: RabbisGarden2026! (change anytime inside /admin/settings)

# 5. Start the local PHP development server (no Vite or npm required!)
php artisan serve
```

## 2. Free Hosting Tips

### InfinityFree (Shared PHP + MySQL Hosting)
1. Update `.env` with your InfinityFree MySQL host, database name, username, and password, and set `APP_ENV=production` and `APP_DEBUG=false`.
2. Point your domain document root to `public/` (or place `.htaccess` in root redirecting requests to `public/`).
3. Uploaded product images go directly into `public/uploads/products/` via `$file->move()`, so `php artisan storage:link` is never needed.
4. Run `php artisan migrate --seed` locally against a local DB and import the SQL dump into phpMyAdmin if SSH is unavailable.

### Render (Docker + PHP 8.2 Web Service)
1. Add a `Dockerfile` using `php:8.2-apache`, enable `mod_rewrite`, set `DocumentRoot /var/www/html/public`, and run `composer install --no-dev --optimize-autoloader`.
2. Set `APP_KEY` and your database connection variables in Render Environment Variables.
3. Run `php artisan migrate --force --seed` in your container start command before launching Apache.
