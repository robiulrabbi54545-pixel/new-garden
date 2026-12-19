<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use RuntimeException;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_number',
        'customer_name',
        'phone',
        'delivery_area',
        'address',
        'items',
        'subtotal',
        'delivery_charge',
        'total',
        'status',
    ];

    protected $casts = [
        'items' => 'array',
        'subtotal' => 'integer',
        'delivery_charge' => 'integer',
        'total' => 'integer',
    ];

    public static function generateUniqueOrderNumber(int $maxAttempts = 10): string
    {
        for ($attempt = 0; $attempt < $maxAttempts; $attempt++) {
            $token = strtoupper(bin2hex(random_bytes(4)));
            $candidate = 'RG-' . $token;

            if (!static::where('order_number', $candidate)->exists()) {
                return $candidate;
            }
        }

        throw new RuntimeException('Unable to generate a unique order number after multiple attempts.');
    }
}
