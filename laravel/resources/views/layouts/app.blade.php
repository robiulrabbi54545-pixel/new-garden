<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', "Rabbi's Garden — Handcrafted Cha, Coffee & Sweet Gift Hampers")</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        serif: ['Playfair Display', 'Georgia', 'serif'],
                        sans: ['Inter', 'system-ui', 'sans-serif'],
                    }
                }
            }
        }
    </script>
    <style>
        body {
            background: linear-gradient(155deg, #132218 0%, #17281E 50%, #1B2D22 100%);
            color: #F2F5EE;
            font-family: 'Inter', system-ui, sans-serif;
            min-height: 100vh;
        }
        .glass-card {
            background: rgba(255, 255, 255, 0.06);
            border: 1px solid rgba(255, 255, 255, 0.12);
            backdrop-filter: blur(12px);
        }
    </style>
</head>
<body class="flex flex-col min-h-screen antialiased">
    @php
        $cartItems = session('cart', []);
        $cartCount = collect($cartItems)->sum(fn ($item) => $item['quantity'] ?? 0);
        $siteSettings = class_exists(\App\Models\StoreSetting::class) && \Illuminate\Support\Facades\Schema::hasTable('store_settings')
            ? \App\Models\StoreSetting::current()
            : null;
        $brandName = $siteSettings->store_name ?? "Rabbi's Garden";
        $brandTagline = $siteSettings->tagline ?? 'Handcrafted Cha, Coffee & Sweet Gift Hampers';
        $brandLocation = $siteSettings->location ?? 'Khulna, Bangladesh';
        $brandPhone = $siteSettings->contact_phone ?? '+880 1700-000000';
    @endphp

    <header class="sticky top-0 z-40 border-b border-white/10 bg-[#132218]/85 backdrop-blur-md">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
            <a href="{{ route('shop.index') }}" class="flex items-center gap-2.5 text-[#F2F5EE] shrink-0">
                <span class="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[#C4D1B8]">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 3c4 4 6 8 6 12a6 6 0 1 1-12 0c0-4 2-8 6-12Z"/>
                    </svg>
                </span>
                <span class="font-serif text-lg sm:text-xl font-semibold">{{ $brandName }}</span>
            </a>

            <nav class="hidden md:flex items-center gap-7 text-sm font-medium text-[#A3B1A4]">
                <a href="{{ route('shop.index') }}" class="hover:text-[#F2F5EE] transition-colors">Hampers</a>
                <a href="{{ route('admin.dashboard') }}" class="hover:text-[#F2F5EE] transition-colors">Admin Panel</a>
            </nav>

            <div class="flex items-center gap-3 shrink-0">
                <a href="{{ route('admin.dashboard') }}" class="md:hidden text-xs text-[#A3B1A4] hover:text-[#F2F5EE]">Admin</a>
                <a href="{{ route('shop.cart') }}" class="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm font-medium text-[#F2F5EE] hover:border-[#C4D1B8]/50">
                    <span>Cart</span>
                    <span class="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#C4D1B8] text-[#132218] text-xs font-semibold">
                        {{ $cartCount }}
                    </span>
                </a>
            </div>
        </div>
    </header>

    <div class="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-4">
        @if (session('success'))
            <div class="mb-4 p-4 rounded-2xl bg-[#C4D1B8]/15 border border-[#C4D1B8]/40 text-sm text-[#F2F5EE]">
                {{ session('success') }}
            </div>
        @endif
        @if (session('error'))
            <div class="mb-4 p-4 rounded-2xl bg-red-950/60 border border-red-400/40 text-sm text-red-200">
                {{ session('error') }}
            </div>
        @endif
    </div>

    <main class="flex-1">
        @yield('content')
    </main>

    <footer class="mt-16 border-t border-white/10 bg-[#101C14]/70">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#A3B1A4]">
            <div>
                <p class="font-serif text-lg font-semibold text-[#F2F5EE]">{{ $brandName }}</p>
                <p class="text-xs">{{ $brandTagline }} · {{ $brandLocation }}</p>
            </div>
            <div class="flex flex-wrap items-center gap-6 text-xs">
                <span>{{ $brandLocation }}</span>
                <span>{{ $brandPhone }}</span>
                <span>&copy; {{ date('Y') }} {{ $brandName }}</span>
            </div>
        </div>
    </footer>
</body>
</html>
