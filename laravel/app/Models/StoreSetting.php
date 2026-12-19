<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StoreSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'store_name',
        'tagline',
        'location',
        'contact_phone',
        'delivery_inside_khulna',
        'delivery_outside_khulna',
        'hero_headline',
        'hero_subtext',
    ];

    protected $casts = [
        'delivery_inside_khulna' => 'integer',
        'delivery_outside_khulna' => 'integer',
    ];

    public static function current(): self
    {
        return static::first() ?? new static([
            'store_name' => "Rabbi's Garden",
            'tagline' => 'Handcrafted Cha, Coffee & Sweet Gift Hampers',
            'location' => 'Khulna, Bangladesh',
            'contact_phone' => '+880 1700-000000',
            'delivery_inside_khulna' => 60,
            'delivery_outside_khulna' => 120,
            'hero_headline' => 'Handcrafted Cha, Coffee & Sweet Hampers',
            'hero_subtext' => 'Curated keepsake boxes blending single-origin Sylhet tea, dark Arabica coffee, raw Sundarban wildflower honey, ceramic mugs, and freshly baked cookies.',
        ]);
    }
}
