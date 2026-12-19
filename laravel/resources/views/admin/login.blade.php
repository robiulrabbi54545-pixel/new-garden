@extends('layouts.app')

@section('title', "Admin Login — Rabbi's Garden")

@section('content')
<div class="max-w-md mx-auto px-4 pt-10 pb-16">
    <section class="glass-card rounded-3xl p-8 space-y-6">
        <div class="text-center space-y-1">
            <h1 class="font-serif text-2xl font-semibold text-[#F2F5EE]">Admin Panel Login</h1>
            <p class="text-sm text-[#A3B1A4]">Sign in to manage Rabbi's Garden hampers, orders, and settings.</p>
        </div>

        @if ($errors->any())
            <div class="p-3 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200">
                {{ $errors->first() }}
            </div>
        @endif

        <form method="POST" action="{{ route('admin.login.submit') }}" class="space-y-4">
            @csrf
            <div>
                <label class="block text-xs text-[#C4D1B8] mb-1">Admin Email</label>
                <input type="email" name="email" value="{{ old('email') }}" placeholder="admin@rabbisgarden.com" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
            </div>
            <div>
                <label class="block text-xs text-[#C4D1B8] mb-1">Password</label>
                <input type="password" name="password" placeholder="Enter admin password" required class="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#F2F5EE]">
            </div>
            <button type="submit" class="w-full py-3 rounded-full bg-[#C4D1B8] text-[#132218] text-sm font-semibold hover:bg-[#D5E0CB]">
                Sign In
            </button>
        </form>
    </section>
</div>
@endsection
