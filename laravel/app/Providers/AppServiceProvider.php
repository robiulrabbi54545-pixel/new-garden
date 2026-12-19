<?php

namespace App\Providers;

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Ensure utf8mb4 index compatibility on older MySQL/MariaDB installations (e.g., InfinityFree)
        Schema::defaultStringLength(191);
    }
}
