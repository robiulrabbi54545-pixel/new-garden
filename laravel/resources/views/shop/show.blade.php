@extends('layouts.app')

@section('title', $product->name . " — Rabbi's Garden")

@section('content')
<div class="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-12 space-y-6">
    <a href="{{ route('shop.index') }}" class="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm text-[#F2F5EE]">
        &larr; Back to Hampers
    </a>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-6 glass-card rounded-3xl overflow-hidden bg-[#101D14]">
            <img src="{{ $product->image_url }}" alt="{{ $product->name }}" class="w-full aspect-[4/3] object-cover">
        </div>

        <div class="lg:col-span-6 glass-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div class="space-y-2">
                <p class="text-xs uppercase tracking-widest text-[#C4D1B8]">{{ $product->category }}</p>
                <h1 class="font-serif text-3xl sm:text-4xl font-semibold text-[#F2F5EE]">{{ $product->name }}</h1>
                <p class="text-2xl font-semibold text-[#D5E0CB]">৳{{ number_format($product->price) }}</p>
            </div>

            <p class="text-sm sm:text-base text-[#A3B1A4] leading-relaxed">
                {{ $product->description }}
            </p>

            <div class="space-y-3 pt-2 border-t border-white/10">
                <h2 class="text-xs uppercase tracking-widest text-[#C4D1B8] font-medium">What's Inside</h2>
                <ul class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    @forelse ($product->whats_inside ?? [] as $item)
                        <li class="p-3 rounded-xl bg-white/5 border border-white/10 text-sm text-[#F2F5EE]">
                            {{ $item }}
                        </li>
                    @empty
                        <li class="p-3 rounded-xl bg-white/5 border border-white/10 text-sm text-[#A3B1A4]">
                            Curated Gift Box Packaging
                        </li>
                    @endforelse
                </ul>
            </div>

            <form method="POST" action="{{ route('cart.add', $product) }}" class="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-3">
                @csrf
                <input
                    type="number"
                    name="quantity"
                    value="1"
                    min="1"
                    max="20"
                    class="w-24 px-4 py-3 rounded-full bg-white/5 border border-white/15 text-center text-sm text-[#F2F5EE]"
                >
                <button type="submit" class="flex-1 px-7 py-3 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold hover:bg-[#D5E0CB]">
                    Add to Cart · ৳{{ number_format($product->price) }}
                </button>
            </form>
        </div>
    </div>
</div>
@endsection
