<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Price extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_name_fr',
        'product_name_ar',
        'slug',
        'category',
        'current_price',
        'unit',
        'region',
    ];

    protected $casts = [
        'current_price' => 'decimal:2',
    ];

    public function histories()
    {
        return $this->hasMany(PriceHistory::class)->orderBy('recorded_date', 'asc');
    }
}
