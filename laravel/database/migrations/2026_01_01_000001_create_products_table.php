<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('products')) {
            return;
        }

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('slug', 191)->unique(); // utf8mb4-safe unique index length
            $table->string('category', 100)->index();
            $table->unsignedInteger('price'); // BDT price
            $table->text('description');
            $table->text('whats_inside')->nullable(); // JSON array stored as text for MySQL 5.7/8.0+ compatibility
            $table->string('image_path', 500)->nullable();
            $table->boolean('is_featured')->default(false)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
