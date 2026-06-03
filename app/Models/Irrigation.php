<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Irrigation extends Model
{
    use HasFactory;

    protected $fillable = [
        'culture_id',
        'water_quantity',
        'scheduled_date',
        'status',
        'is_smart_adjusted',
        'rain_forecast_mm',
        'notes',
    ];

    protected $casts = [
        'scheduled_date' => 'date',
        'is_smart_adjusted' => 'boolean',
        'water_quantity' => 'decimal:2',
        'rain_forecast_mm' => 'decimal:2',
    ];

    public function culture()
    {
        return $this->belongsTo(Culture::class);
    }
}
