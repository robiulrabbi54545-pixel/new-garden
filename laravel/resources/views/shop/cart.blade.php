@extends('layouts.app')

@section('title', "My Cart — Rabbi's Garden")

@section('content')
<div class="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-12 space-y-6">
    <div class="flex items-center justify-between">
        <a href="{{ route('shop.index') }}" class="px-4 py-2 rounded-full glass-card text-sm text-[#F2F5EE]">
            &larr; Continue Shopping
        </a>
        <h1 class="font-serif text-2xl sm:text-3xl font-semibold text-[#F2F5EE]">My Cart</h1>
    </div>

    @if (empty($cart))
        <div class="glass-card rounded-3xl p-12 text-center space-y-4">
            <h2 class="font-serif text-2xl text-[#F2F5EE]">Your gift cart is empty</h2>
            <p class="text-sm text-[#A3B1A4]">Explore our curated tea, coffee, honey, and cookie hampers to get started.</p>
            <a href="{{ route('shop.index') }}" class="inline-block px-7 py-3 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold">
                Explore Gift Hampers
            </a>
        </div>
    @else
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div class="lg:col-span-7 space-y-4">
                @foreach ($cart as $id => $item)
                    <div class="glass-card rounded-2xl p-4 flex items-center gap-4">
                        <img src="{{ $item['image_url'] ?? '' }}" alt="{{ $item['name'] ?? 'Hamper' }}" class="w-20 h-20 rounded-xl object-cover bg-[#101D14]">
                        <div class="flex-1 min-w-0">
                            <h2 class="font-serif text-lg font-semibold text-[#F2F5EE] truncate">{{ $item['name'] ?? 'Hamper' }}</h2>
                            <p class="text-xs text-[#A3B1A4]">{{ $item['category'] ?? '' }}</p>
                            <p class="text-sm font-semibold text-[#D5E0CB] mt-1">৳{{ number_format($item['price'] ?? 0) }}</p>
                        </div>
                        <div class="flex items-center gap-2">
                            <form method="POST" action="{{ route('cart.update', $id) }}">
                                @csrf
                                <input type="hidden" name="action" value="decrement">
                                <button type="submit" class="w-8 h-8 rounded-full bg-white/10 text-[#F2F5EE]">-</button>
                            </form>
                            <span class="w-6 text-center text-sm font-semibold">{{ $item['quantity'] ?? 1 }}</span>
                            <form method="POST" action="{{ route('cart.update', $id) }}">
                                @csrf
                                <input type="hidden" name="action" value="increment">
                                <button type="submit" class="w-8 h-8 rounded-full bg-white/10 text-[#F2F5EE]">+</button>
                            </form>
                            <form method="POST" action="{{ route('cart.remove', $id) }}">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="ml-2 text-xs text-red-300 hover:underline">Remove</button>
                            </form>
                        </div>
                    </div>
                @endforeach
            </div>

            <div class="lg:col-span-5 glass-card rounded-3xl p-6 space-y-6">
                <div class="space-y-2 text-sm border-b border-white/10 pb-4">
                    <h2 class="font-serif text-xl font-semibold text-[#F2F5EE] mb-3">Order Summary</h2>
                    <div class="flex justify-between text-[#A3B1A4]">
                        <span>Subtotal</span>
                        <span class="text-[#F2F5EE]">৳{{ number_format($subtotal) }}</span>
                    </div>
                    <div class="flex justify-between text-[#A3B1A4]">
                        <span>Delivery (Inside Khulna ৳{{ $settings->delivery_inside_khulna ?? 60 }} / Outside ৳{{ $settings->delivery_outside_khulna ?? 120 }})</span>
                        <span class="text-[#F2F5EE]">৳{{ number_format($deliveryCharge) }}</span>
                    </div>
                    <div class="flex justify-between text-base font-semibold text-[#F2F5EE] pt-2 border-t border-white/10">
                        <span>Estimated Total</span>
                        <span class="text-[#D5E0CB]">৳{{ number_format($total) }}</span>
                    </div>
                </div>

                <form method="POST" action="{{ route('shop.checkout') }}" class="space-y-4">
                    @csrf
                    <h3 class="font-serif text-lg font-semibold text-[#F2F5EE]">Cash on Delivery Details</h3>

                    @if ($errors->any())
                        <div class="p-3 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200">
                            {{ $errors->first() }}
                        </div>
                    @endif

                    <div>
                        <label class="block text-xs text-[#C4D1B8] mb-1">Full Name</label>
                        <input type="text" name="customer_name" value="{{ old('customer_name') }}" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                    </div>
                    <div>
                        <label class="block text-xs text-[#C4D1B8] mb-1">Phone Number</label>
                        <input type="text" name="phone" value="{{ old('phone') }}" placeholder="01712345678" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                    </div>
                    <div>
                        <label class="block text-xs text-[#C4D1B8] mb-1">Delivery Area</label>
                        <select name="delivery_area" class="w-full px-4 py-2.5 rounded-xl bg-[#182A1E] border border-white/15 text-sm text-[#F2F5EE]">
                            <option value="Inside Khulna" {{ old('delivery_area') === 'Inside Khulna' ? 'selected' : '' }}>Inside Khulna (৳{{ $settings->delivery_inside_khulna ?? 60 }})</option>
                            <option value="Outside Khulna" {{ old('delivery_area') === 'Outside Khulna' ? 'selected' : '' }}>Outside Khulna (৳{{ $settings->delivery_outside_khulna ?? 120 }})</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs text-[#C4D1B8] mb-1">Full Delivery Address</label>
                        <textarea name="address" rows="3" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">{{ old('address') }}</textarea>
                    </div>

                    <button type="submit" class="w-full py-3.5 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold hover:bg-[#D5E0CB]">
                        Confirm Cash on Delivery Order
                    </button>
                </form>
            </div>
        </div>
    @endif
</div>
@endsection
