<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Initial Admin Seed Configuration
    |--------------------------------------------------------------------------
    | Read strictly from environment variables. Never commit real passwords.
    */
    'seed_name' => env('ADMIN_NAME', "Rabbi's Garden Admin"),
    'seed_email' => env('ADMIN_EMAIL'),
    'seed_phone' => env('ADMIN_PHONE'),
    'seed_password' => env('ADMIN_PASSWORD'),

    /*
    |--------------------------------------------------------------------------
    | Admin Login Rate Limiting
    |--------------------------------------------------------------------------
    */
    'login_max_attempts' => (int) env('ADMIN_LOGIN_MAX_ATTEMPTS', 5),
    'login_decay_seconds' => (int) env('ADMIN_LOGIN_DECAY_SECONDS', 60),
];
