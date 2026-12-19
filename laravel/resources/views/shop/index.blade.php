@extends('layouts.app')

@section('content')
<div class="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-12 space-y-10">
    {{-- Search Bar --}}
    <form method="GET" action="{{ route('shop.index') }}" class="max-w-2xl mx-auto flex gap-2">
        @if($activeCategory && $activeCategory !== 'All Hampers')
            <input type="hidden" name="category" value="{{ $activeCategory }}">
        @endif
        <input
            type="search"
            name="search"
            value="{{ $search ?? '' }}"
            placeholder="Search cha, coffee, honey, cookies..."
            class="flex-1 h-12 px-5 rounded-full glass-card text-sm text-[#F2F5EE] placeholder-[#A3B1A4] focus:outline-none focus:border-[#C4D1B8]"
        >
        <button type="submit" class="px-6 h-12 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold hover:bg-[#D5E0CB]">
            Search
        </button>
    </form>

    {{-- Hero Banner --}}
    <section class="glass-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div class="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center gap-5">
            <p class="text-xs uppercase tracking-widest text-[#C4D1B8]">{{ $settings->location ?? 'Khulna, Bangladesh' }} · Handcrafted Gift Atelier</p>
            <h1 class="font-serif text-3xl sm:text-5xl font-semibold leading-tight text-[#F2F5EE]">
                {{ $settings->hero_headline ?? 'Handcrafted Cha, Coffee & Sweet Hampers' }}
            </h1>
            <p class="text-sm sm:text-base text-[#A3B1A4] leading-relaxed max-w-xl">
                {{ $settings->hero_subtext ?? 'Curated gift boxes blending Sylhet black tea, specialty Arabica coffee, pure Sundarban honey, ceramic mugs, and baked cookies.' }}
            </p>
            <div>
                <a href="#hampers" class="inline-flex items-center px-7 py-3 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold hover:bg-[#D5E0CB]">
                    Shop Hampers
                </a>
            </div>
        </div>
        <div class="lg:col-span-5 min-h-[260px] bg-[#101D14]">
            <img
                src="{{ $featuredProduct->image_url ?? 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80' }}"
                alt="{{ $featuredProduct->name ?? 'Featured Gift Hamper' }}"
                class="w-full h-full object-cover"
            >
        </div>
    </section>

    {{-- Category Filter Bar --}}
    <section class="space-y-4">
        <h2 class="font-serif text-2xl font-semibold text-[#F2F5EE]">Browse Collections</h2>
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
            @foreach ($categories as $cat)
                @php $isActive = ($activeCategory ?? 'All Hampers') === $cat; @endphp
                <a
                    href="{{ route('shop.index', ['category' => $cat, 'search' => $search]) }}"
                    class="px-4 py-3 rounded-2xl text-center text-xs sm:text-sm font-medium border transition-colors {{ $isActive ? 'bg-[#C4D1B8]/20 border-[#C4D1B8]/60 text-[#F2F5EE]' : 'bg-white/5 border-white/10 text-[#A3B1A4] hover:text-[#F2F5EE]' }}"
                >
                    {{ $cat }}
                </a>
            @endforeach
        </div>
    </section>

    {{-- Product Grid --}}
    <section id="hampers" class="space-y-6">
        <h2 class="font-serif text-2xl sm:text-3xl font-semibold text-[#F2F5EE]">
            {{ $activeCategory ?? 'All Hampers' }}
        </h2>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            @forelse ($products as $product)
                <article class="glass-card rounded-2xl overflow-hidden flex flex-col">
                    <a href="{{ route('shop.show', $product) }}" class="block aspect-[4/3] bg-[#101D14] overflow-hidden">
                        <img
                            src="{{ $product->image_url }}"
                            alt="{{ $product->name }}"
                            class="w-full h-full object-cover"
                        >
                    </a>
                    <div class="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div class="space-y-1.5">
                            <p class="text-xs text-[#A3B1A4]">{{ $product->category }}</p>
                            <h3 class="font-serif text-lg font-semibold text-[#F2F5EE]">
                                <a href="{{ route('shop.show', $product) }}" class="hover:text-[#D5E0CB]">
                                    {{ $product->name }}
                                </a>
                            </h3>
                            <p class="text-sm text-[#A3B1A4] line-clamp-2">{{ $product->description }}</p>
                        </div>
                        <div class="pt-3 border-t border-white/10 flex items-center justify-between">
                            <span class="text-base font-semibold text-[#F2F5EE]">৳{{ number_format($product->price) }}</span>
                            <div class="flex items-center gap-2">
                                <a href="{{ route('shop.show', $product) }}" class="px-3.5 py-1.5 rounded-full border border-white/15 text-xs text-[#F2F5EE]">
                                    Details
                                </a>
                                <form method="POST" action="{{ route('cart.add', $product) }}">
                                    @csrf
                                    <button type="submit" class="px-4 py-1.5 rounded-full bg-[#C4D1B8] text-[#132218] text-xs font-semibold hover:bg-[#D5E0CB]">
                                        + Add
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </article>
            @empty
                <div class="col-span-full glass-card rounded-3xl p-10 text-center space-y-3">
                    <h3 class="font-serif text-xl text-[#F2F5EE]">No hampers found</h3>
                    <p class="text-sm text-[#A3B1A4]">Try clearing your search filter to see all available gift boxes.</p>
                    <a href="{{ route('shop.index') }}" class="inline-block px-6 py-2 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold">
                        View All Hampers
                    </a>
                </div>
            @endforelse
        </div>
    </section>
</div>
@endsection
