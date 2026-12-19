<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\ShopController;
use Illuminate\Support\Facades\Route;

// Storefront Routes
Route::get('/', [ShopController::class, 'index'])->name('shop.index');
Route::get('/products/{product}', [ShopController::class, 'show'])->name('shop.show');

// Cart & Cash on Delivery Checkout
Route::get('/cart', [ShopController::class, 'cart'])->name('shop.cart');
Route::post('/cart/add/{product}', [ShopController::class, 'addToCart'])->name('cart.add');
Route::post('/cart/update/{id}', [ShopController::class, 'updateCart'])->name('cart.update');
Route::delete('/cart/remove/{id}', [ShopController::class, 'removeFromCart'])->name('cart.remove');
Route::post('/checkout', [ShopController::class, 'checkout'])->name('shop.checkout');

// Admin Authentication & Protected Panel
Route::get('/admin/login', [AdminController::class, 'showLogin'])->name('admin.login');
Route::post('/admin/login', [AdminController::class, 'login'])->name('admin.login.submit');

Route::middleware(['admin.auth'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::post('/logout', [AdminController::class, 'logout'])->name('logout');

    // Manage Products (Create, Edit, Update, Feature, Delete)
    Route::post('/products', [AdminController::class, 'storeProduct'])->name('products.store');
    Route::get('/products/{product}/edit', [AdminController::class, 'editProduct'])->name('products.edit');
    Route::put('/products/{product}', [AdminController::class, 'updateProduct'])->name('products.update');
    Route::patch('/products/{product}/featured', [AdminController::class, 'toggleFeaturedProduct'])->name('products.featured');
    Route::delete('/products/{product}', [AdminController::class, 'destroyProduct'])->name('products.destroy');

    // Manage Orders (Toggle Status, Delete)
    Route::patch('/orders/{order}/toggle', [AdminController::class, 'toggleOrderStatus'])->name('orders.toggle');
    Route::delete('/orders/{order}', [AdminController::class, 'destroyOrder'])->name('orders.destroy');

    // Admin Profile (Name, Email, Phone, Photo), Password & Store Settings
    Route::get('/settings', [AdminController::class, 'showSettings'])->name('settings');
    Route::put('/profile', [AdminController::class, 'updateProfile'])->name('profile.update');
    Route::put('/password', [AdminController::class, 'updatePassword'])->name('password.update');
    Route::put('/store-settings', [AdminController::class, 'updateStoreSettings'])->name('store.update');
    Route::put('/settings', [AdminController::class, 'updateSettings'])->name('settings.update');
});
