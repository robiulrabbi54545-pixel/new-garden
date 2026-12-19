# Rabbi's Garden — Laravel 13 Setup & Deployment Guide

> **Requirements:** PHP 8.3+, Composer 2.x, MySQL 8.0+ / MariaDB 10.6+ (no Vite or npm build step required).

## 1. Install Dependencies & Generate `vendor/`

```bash
cd laravel
composer install
cp .env.example .env
php artisan key:generate
```

## 2. Configure MySQL in `.env`

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=rabbis_garden
DB_USERNAME=your_mysql_user
DB_PASSWORD=your_mysql_password
```

## 3. Run Migrations & Seed Store Data

```bash
php artisan migrate --seed
```

> **Security Note:** `DatabaseSeeder` never overwrites existing admin accounts and never creates a weak/default password in production.

## 4. Create the Initial Admin Account (Min 12-Character Password)

```bash
php artisan admin:setup
```

Or set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` (12+ chars) temporarily in `.env` before running `php artisan db:seed`, then remove `ADMIN_PASSWORD` from `.env`.

## 5. Run Locally

```bash
php artisan serve
```

## 6. InfinityFree / Shared Hosting Notes
- Run `composer install --no-dev --optimize-autoloader` locally so `vendor/` is complete before uploading.
- Point domain DocumentRoot to `public/` (never expose `.env`, `storage/`, or `app/`).
- Export your migrated MySQL database as `.sql` and import it via phpMyAdmin.
- Product & avatar uploads save directly to `public/uploads/products/` and `public/uploads/avatars/` (no `storage:link` needed).
- Default `CACHE_STORE=file` and `SESSION_DRIVER=file` ensure login rate limiting and sessions work out of the box on shared hosting.
