@extends('layouts.app')

@section('title', "Edit Product — Rabbi's Garden")

@section('content')
<div class="max-w-2xl mx-auto px-4 sm:px-6 pt-4 pb-14 space-y-6">
    <div class="flex items-center justify-between gap-4">
        <a href="{{ route('admin.dashboard') }}" class="px-4 py-2 rounded-full glass-card text-sm text-[#F2F5EE]">
            &larr; Back to Dashboard
        </a>
        <h1 class="font-serif text-2xl font-semibold text-[#F2F5EE]">Edit Gift Hamper</h1>
    </div>

    <section class="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
        @if ($errors->any())
            <div class="p-3 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200">
                {{ $errors->first() }}
            </div>
        @endif

        <div class="flex items-center gap-4 pb-4 border-b border-white/10">
            <img src="{{ $product->image_url }}" alt="{{ $product->name }}" class="w-20 h-20 rounded-2xl object-cover bg-[#101D14]">
            <div>
                <p class="text-xs text-[#C4D1B8]">Currently Editing</p>
                <p class="font-serif text-lg font-semibold text-[#F2F5EE]">{{ $product->name }}</p>
            </div>
        </div>

        <form method="POST" action="{{ route('admin.products.update', $product) }}" enctype="multipart/form-data" class="space-y-4">
            @csrf
            @method('PUT')

            <div>
                <label class="block text-xs text-[#C4D1B8] mb-1">Hamper Name</label>
                <input type="text" name="name" value="{{ old('name', $product->name) }}" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Category</label>
                    <select name="category" class="w-full px-3 py-2.5 rounded-xl bg-[#182A1E] border border-white/15 text-sm text-[#F2F5EE]">
                        @foreach (['Tea & Coffee', 'Cookies & Sweets', 'Honey & Mugs', 'Gift Boxes'] as $cat)
                            <option value="{{ $cat }}" {{ old('category', $product->category) === $cat ? 'selected' : '' }}>
                                {{ $cat }}
                            </option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Price (BDT)</label>
                    <input type="number" name="price" value="{{ old('price', $product->price) }}" min="50" required class="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>
            </div>

            <div>
                <label class="block text-xs text-[#C4D1B8] mb-1">Description</label>
                <textarea name="description" rows="4" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">{{ old('description', $product->description) }}</textarea>
            </div>

            <div>
                <label class="block text-xs text-[#C4D1B8] mb-1">What's Inside (comma separated)</label>
                <input type="text" name="whats_inside" value="{{ old('whats_inside', implode(', ', $product->whats_inside ?? [])) }}" class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
            </div>

            <div>
                <label class="block text-xs text-[#C4D1B8] mb-1">Upload Replacement Photo (optional)</label>
                <input type="file" name="image" accept="image/*" class="w-full text-xs text-[#A3B1A4]">
            </div>

            <div>
                <label class="block text-xs text-[#C4D1B8] mb-1">Or Replacement Image URL (optional)</label>
                <input type="url" name="image_url" value="{{ old('image_url') }}" placeholder="Leave blank to keep current photo" class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
            </div>

            <div class="flex items-center gap-3 pt-2">
                <button type="submit" class="flex-1 py-3 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold hover:bg-[#D5E0CB]">
                    Save Changes
                </button>
                <a href="{{ route('admin.dashboard') }}" class="px-6 py-3 rounded-full border border-white/15 text-sm text-[#A3B1A4] hover:text-[#F2F5EE]">
                    Cancel
                </a>
            </div>
        </form>
    </section>
</div>
@endsection
