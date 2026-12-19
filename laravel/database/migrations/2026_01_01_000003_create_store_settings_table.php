<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('store_settings')) {
            return;
        }

        Schema::create('store_settings', function (Blueprint $table) {
            $table->id();
            $table->string('store_name', 120)->default("Rabbi's Garden");
            $table->string('tagline', 200)->default('Handcrafted Cha, Coffee & Sweet Gift Hampers');
            $table->string('location', 120)->default('Khulna, Bangladesh');
            $table->string('contact_phone', 40)->default('+880 1700-000000');
            $table->unsignedInteger('delivery_inside_khulna')->default(60);
            $table->unsignedInteger('delivery_outside_khulna')->default(120);
            $table->string('hero_headline', 180)->default('Handcrafted Cha, Coffee & Sweet Hampers');
            $table->text('hero_subtext')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_settings');
    }
};
