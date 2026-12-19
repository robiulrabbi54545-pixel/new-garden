@extends('layouts.app')

@section('title', "Admin Dashboard — " . ($settings->store_name ?? "Rabbi's Garden"))

@section('content')
<div class="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-14 space-y-8">
    {{-- Header with Admin Avatar & Name --}}
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl overflow-hidden bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                @if (!empty($admin->avatar_url))
                    <img src="{{ $admin->avatar_url }}" alt="{{ $admin->name }}" class="w-full h-full object-cover">
                @else
                    <span class="font-serif text-lg font-semibold text-[#C4D1B8]">
                        {{ strtoupper(substr($admin->name ?? 'A', 0, 1)) }}
                    </span>
                @endif
            </div>
            <div>
                <p class="text-xs uppercase tracking-widest text-[#C4D1B8]">{{ $admin->email ?? session('admin_email') }}</p>
                <h1 class="font-serif text-2xl sm:text-3xl font-semibold text-[#F2F5EE]">{{ $admin->name ?? 'Admin Dashboard' }}</h1>
            </div>
        </div>
        <div class="flex flex-wrap items-center gap-3">
            <a href="{{ route('admin.settings') }}" class="px-5 py-2 rounded-full glass-card text-xs font-medium text-[#F2F5EE] hover:border-[#C4D1B8]/50">
                Profile &amp; Settings
            </a>
            <form method="POST" action="{{ route('admin.logout') }}">
                @csrf
                <button type="submit" class="px-5 py-2 rounded-full border border-white/15 text-xs font-medium text-[#A3B1A4] hover:text-[#F2F5EE]">
                    Logout
                </button>
            </form>
        </div>
    </div>

    {{-- Summary Metrics --}}
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="glass-card rounded-2xl p-5">
            <p class="text-xs text-[#A3B1A4]">Total Sales</p>
            <p class="font-serif text-2xl font-semibold text-[#F2F5EE] mt-1">৳{{ number_format($totalRevenue ?? 0) }}</p>
        </div>
        <div class="glass-card rounded-2xl p-5">
            <p class="text-xs text-[#A3B1A4]">Collected Revenue</p>
            <p class="font-serif text-2xl font-semibold text-[#D5E0CB] mt-1">৳{{ number_format($completedRevenue ?? 0) }}</p>
        </div>
        <div class="glass-card rounded-2xl p-5">
            <p class="text-xs text-[#A3B1A4]">Pending Orders</p>
            <p class="font-serif text-2xl font-semibold text-amber-200 mt-1">{{ $pendingCount ?? 0 }}</p>
        </div>
        <div class="glass-card rounded-2xl p-5">
            <p class="text-xs text-[#A3B1A4]">Active Hampers</p>
            <p class="font-serif text-2xl font-semibold text-[#F2F5EE] mt-1">{{ $activeHampersCount ?? 0 }}</p>
        </div>
    </section>

    {{-- Manage Orders with Search & Status Filter --}}
    <section class="glass-card rounded-3xl p-6 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 class="font-serif text-xl font-semibold text-[#F2F5EE]">Customer Orders</h2>
            <form method="GET" action="{{ route('admin.dashboard') }}" class="flex flex-wrap items-center gap-2">
                <input
                    type="search"
                    name="order_search"
                    value="{{ $orderSearch ?? '' }}"
                    placeholder="Order #, name, phone..."
                    class="px-4 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs text-[#F2F5EE]"
                >
                <select name="status" class="px-3 py-1.5 rounded-full bg-[#182A1E] border border-white/15 text-xs text-[#F2F5EE]">
                    @foreach (['All', 'Pending', 'Completed'] as $st)
                        <option value="{{ $st }}" {{ ($orderStatus ?? 'All') === $st ? 'selected' : '' }}>{{ $st }}</option>
                    @endforeach
                </select>
                <button type="submit" class="px-4 py-1.5 rounded-full bg-[#C4D1B8] text-[#132218] text-xs font-semibold">Filter</button>
            </form>
        </div>

        <div class="divide-y divide-white/10">
            @forelse ($orders as $order)
                <div class="py-4 first:pt-1 last:pb-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div class="space-y-1">
                        <p class="text-sm font-semibold text-[#F2F5EE]">
                            {{ $order->order_number }} · {{ $order->customer_name }} ({{ $order->phone }})
                        </p>
                        <p class="text-xs text-[#A3B1A4]">{{ $order->delivery_area }} — {{ $order->address }}</p>
                        <p class="text-xs text-[#D5E0CB]">
                            @foreach ($order->items ?? [] as $item)
                                {{ $item['name'] ?? 'Item' }} &times; {{ $item['quantity'] ?? 1 }}@if(!$loop->last), @endif
                            @endforeach
                        </p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2.5">
                        <span class="text-base font-semibold text-[#F2F5EE]">৳{{ number_format($order->total) }}</span>
                        <span class="px-3 py-1 rounded-lg text-xs border {{ $order->status === 'Completed' ? 'bg-[#C4D1B8]/20 border-[#C4D1B8]/40 text-[#D5E0CB]' : 'bg-amber-950/40 border-amber-400/40 text-amber-200' }}">
                            {{ $order->status }}
                        </span>
                        <form method="POST" action="{{ route('admin.orders.toggle', $order) }}">
                            @csrf
                            @method('PATCH')
                            <button type="submit" class="px-3.5 py-1.5 rounded-full border border-white/15 text-xs text-[#F2F5EE] hover:bg-white/10">
                                {{ $order->status === 'Pending' ? 'Mark Completed' : 'Mark Pending' }}
                            </button>
                        </form>
                        <form method="POST" action="{{ route('admin.orders.destroy', $order) }}">
                            @csrf
                            @method('DELETE')
                            <button type="submit" class="px-3 py-1.5 rounded-full border border-white/15 text-xs text-red-300 hover:bg-red-950/40">
                                Delete
                            </button>
                        </form>
                    </div>
                </div>
            @empty
                <p class="text-sm text-[#A3B1A4] py-3">No matching customer orders found.</p>
            @endforelse
        </div>
    </section>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {{-- Add New Hamper --}}
        <section class="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
            <h2 class="font-serif text-xl font-semibold text-[#F2F5EE]">Add New Hamper</h2>

            @if ($errors->any())
                <div class="p-3 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200">
                    {{ $errors->first() }}
                </div>
            @endif

            <form method="POST" action="{{ route('admin.products.store') }}" enctype="multipart/form-data" class="space-y-4">
                @csrf
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Hamper Name</label>
                    <input type="text" name="name" value="{{ old('name') }}" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs text-[#C4D1B8] mb-1">Category</label>
                        <select name="category" class="w-full px-3 py-2.5 rounded-xl bg-[#182A1E] border border-white/15 text-sm text-[#F2F5EE]">
                            <option value="Tea & Coffee">Tea &amp; Coffee</option>
                            <option value="Cookies & Sweets">Cookies &amp; Sweets</option>
                            <option value="Honey & Mugs">Honey &amp; Mugs</option>
                            <option value="Gift Boxes">Gift Boxes</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs text-[#C4D1B8] mb-1">Price (BDT)</label>
                        <input type="number" name="price" value="{{ old('price') }}" min="50" required class="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                    </div>
                </div>
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Description</label>
                    <textarea name="description" rows="3" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">{{ old('description') }}</textarea>
                </div>
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">What's Inside (comma separated)</label>
                    <input type="text" name="whats_inside" value="{{ old('whats_inside') }}" placeholder="Sylhet Tea, Almond Cookies, Sage Mug" class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Upload Image (saved to public/uploads/products/)</label>
                    <input type="file" name="image" accept="image/*" class="w-full text-xs text-[#A3B1A4]">
                </div>
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Or Image URL (optional)</label>
                    <input type="url" name="image_url" value="{{ old('image_url') }}" placeholder="https://images.unsplash.com/..." class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>
                <button type="submit" class="w-full py-3 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold hover:bg-[#D5E0CB]">
                    Add Gift Hamper
                </button>
            </form>
        </section>

        {{-- Product List with Search, Feature, Edit & Delete --}}
        <section class="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 class="font-serif text-xl font-semibold text-[#F2F5EE]">Manage Products</h2>
                <form method="GET" action="{{ route('admin.dashboard') }}" class="flex items-center gap-2">
                    @if (!empty($orderSearch))
                        <input type="hidden" name="order_search" value="{{ $orderSearch }}">
                    @endif
                    @if (!empty($orderStatus) && $orderStatus !== 'All')
                        <input type="hidden" name="status" value="{{ $orderStatus }}">
                    @endif
                    <input
                        type="search"
                        name="product_search"
                        value="{{ $productSearch ?? '' }}"
                        placeholder="Search name, category..."
                        class="px-4 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs text-[#F2F5EE]"
                    >
                    <button type="submit" class="px-4 py-1.5 rounded-full bg-[#C4D1B8] text-[#132218] text-xs font-semibold">Search</button>
                </form>
            </div>
            <div class="divide-y divide-white/10">
                @forelse ($products as $product)
                    <div class="py-3.5 first:pt-1 last:pb-1 flex items-center gap-4">
                        <img src="{{ $product->image_url }}" alt="{{ $product->name }}" class="w-16 h-16 rounded-xl object-cover bg-[#101D14]">
                        <div class="flex-1 min-w-0">
                            <h3 class="font-serif text-base font-semibold text-[#F2F5EE] truncate">{{ $product->name }}</h3>
                            <p class="text-xs text-[#A3B1A4]">
                                {{ $product->category }} · ৳{{ number_format($product->price) }}
                                @if ($product->is_featured)
                                    · <span class="text-amber-200">Featured</span>
                                @endif
                            </p>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <form method="POST" action="{{ route('admin.products.featured', $product) }}">
                                @csrf
                                @method('PATCH')
                                <button type="submit" class="px-3 py-1.5 rounded-full border {{ $product->is_featured ? 'border-amber-300/60 text-amber-200 bg-amber-950/40' : 'border-white/15 text-[#A3B1A4]' }} text-xs hover:text-amber-200">
                                    {{ $product->is_featured ? 'Featured' : 'Feature' }}
                                </button>
                            </form>
                            <a href="{{ route('admin.products.edit', $product) }}" class="px-3.5 py-1.5 rounded-full border border-white/15 text-xs text-[#F2F5EE] hover:bg-white/10">
                                Edit
                            </a>
                            <form method="POST" action="{{ route('admin.products.destroy', $product) }}">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="px-3.5 py-1.5 rounded-full border border-white/15 text-xs text-red-300 hover:bg-red-950/40">
                                    Delete
                                </button>
                            </form>
                        </div>
                    </div>
                @empty
                    <p class="text-sm text-[#A3B1A4] py-3">No hampers created yet.</p>
                @endforelse
            </div>
        </section>
    </div>
</div>
@endsection
