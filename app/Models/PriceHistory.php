<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PriceHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'price_id',
        'price',
        'recorded_date',
    ];

    protected $casts = [
        'recorded_date' => 'date',
        'price' => 'decimal:2',
    ];

    public function productPrice()
    {
        return $this->belongsTo(Price::class, 'price_id');
    }
}
