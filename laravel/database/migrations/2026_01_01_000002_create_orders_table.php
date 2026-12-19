<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('orders')) {
            return;
        }

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 32)->unique(); // Database-enforced uniqueness
            $table->string('customer_name', 120);
            $table->string('phone', 30)->index();
            $table->string('delivery_area', 60);
            $table->text('address');
            $table->text('items'); // JSON array of ordered items
            $table->unsignedInteger('subtotal');
            $table->unsignedInteger('delivery_charge');
            $table->unsignedInteger('total');
            $table->string('status', 30)->default('Pending')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
