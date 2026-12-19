@extends('layouts.app')

@section('title', "Admin Profile & Settings — " . ($settings->store_name ?? "Rabbi's Garden"))

@section('content')
<div class="max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-8">
    <div class="flex items-center justify-between gap-4">
        <a href="{{ route('admin.dashboard') }}" class="px-4 py-2 rounded-full glass-card text-sm text-[#F2F5EE]">
            &larr; Back to Dashboard
        </a>
        <h1 class="font-serif text-2xl sm:text-3xl font-semibold text-[#F2F5EE]">Profile &amp; Store Settings</h1>
    </div>

    @if ($errors->any())
        <div class="p-3 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200">
            {{ $errors->first() }}
        </div>
    @endif

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {{-- 1. Admin Profile & Photo --}}
        <section class="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div>
                <h2 class="font-serif text-xl font-semibold text-[#F2F5EE]">Admin Profile</h2>
                <p class="text-xs text-[#A3B1A4]">Change your name, email, phone number, and profile photo.</p>
            </div>

            <form method="POST" action="{{ route('admin.profile.update') }}" enctype="multipart/form-data" class="space-y-4">
                @csrf
                @method('PUT')

                <div class="flex items-center gap-4 pb-3 border-b border-white/10">
                    <div class="w-16 h-16 rounded-2xl overflow-hidden bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                        @if (!empty($admin->avatar_url))
                            <img src="{{ $admin->avatar_url }}" alt="{{ $admin->name }}" class="w-full h-full object-cover">
                        @else
                            <span class="font-serif text-2xl font-semibold text-[#C4D1B8]">
                                {{ strtoupper(substr($admin->name ?? 'A', 0, 1)) }}
                            </span>
                        @endif
                    </div>
                    <div class="space-y-1.5">
                        <input type="file" name="avatar" accept="image/*" class="text-xs text-[#A3B1A4]">
                        @if (!empty($admin->avatar_path))
                            <label class="inline-flex items-center gap-1.5 text-xs text-red-300">
                                <input type="checkbox" name="remove_avatar" value="1">
                                Remove current photo
                            </label>
                        @endif
                    </div>
                </div>

                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Full Name</label>
                    <input type="text" name="name" value="{{ old('name', $admin->name) }}" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>

                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Admin Email / Login Username</label>
                    <input type="text" name="email" value="{{ old('email', $admin->email) }}" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>

                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Phone Number</label>
                    <input type="text" name="phone" value="{{ old('phone', $admin->phone) }}" class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>

                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Or Photo URL (optional)</label>
                    <input type="url" name="avatar_url" value="{{ old('avatar_url') }}" placeholder="https://..." class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>

                <button type="submit" class="w-full py-3 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold hover:bg-[#D5E0CB]">
                    Save Profile Changes
                </button>
            </form>
        </section>

        {{-- 2. Change Password --}}
        <section class="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div>
                <h2 class="font-serif text-xl font-semibold text-[#F2F5EE]">Change Password</h2>
                <p class="text-xs text-[#A3B1A4]">Enter your current password to set a new one securely.</p>
            </div>

            <form method="POST" action="{{ route('admin.password.update') }}" class="space-y-4">
                @csrf
                @method('PUT')

                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Current Password</label>
                    <input type="password" name="current_password" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>

                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">New Password</label>
                    <input type="password" name="new_password" placeholder="Min 12 characters" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>

                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Confirm New Password</label>
                    <input type="password" name="new_password_confirmation" placeholder="Repeat new password" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>

                <button type="submit" class="w-full py-3 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold hover:bg-[#D5E0CB]">
                    Update Password
                </button>
            </form>
        </section>
    </div>

    {{-- 3. Storefront & Delivery Settings --}}
    <section class="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div>
            <h2 class="font-serif text-xl font-semibold text-[#F2F5EE]">Storefront &amp; Delivery Settings</h2>
            <p class="text-xs text-[#A3B1A4]">Changes apply immediately across your storefront, cart checkout, and footer.</p>
        </div>

        <form method="POST" action="{{ route('admin.store.update') }}" class="space-y-4">
            @csrf
            @method('PUT')

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Store Name</label>
                    <input type="text" name="store_name" value="{{ old('store_name', $settings->store_name) }}" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Contact Phone</label>
                    <input type="text" name="contact_phone" value="{{ old('contact_phone', $settings->contact_phone) }}" class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Tagline</label>
                    <input type="text" name="tagline" value="{{ old('tagline', $settings->tagline) }}" class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Location</label>
                    <input type="text" name="location" value="{{ old('location', $settings->location) }}" class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Delivery Charge — Inside Khulna (৳)</label>
                    <input type="number" name="delivery_inside_khulna" value="{{ old('delivery_inside_khulna', $settings->delivery_inside_khulna) }}" min="0" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>
                <div>
                    <label class="block text-xs text-[#C4D1B8] mb-1">Delivery Charge — Outside Khulna (৳)</label>
                    <input type="number" name="delivery_outside_khulna" value="{{ old('delivery_outside_khulna', $settings->delivery_outside_khulna) }}" min="0" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
                </div>
            </div>

            <div>
                <label class="block text-xs text-[#C4D1B8] mb-1">Homepage Hero Headline</label>
                <input type="text" name="hero_headline" value="{{ old('hero_headline', $settings->hero_headline) }}" class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
            </div>

            <div>
                <label class="block text-xs text-[#C4D1B8] mb-1">Homepage Hero Subtext</label>
                <textarea name="hero_subtext" rows="3" class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">{{ old('hero_subtext', $settings->hero_subtext) }}</textarea>
            </div>

            <button type="submit" class="px-8 py-3 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold hover:bg-[#D5E0CB]">
                Save Store Settings
            </button>
        </form>
    </section>
</div>
@endsection
