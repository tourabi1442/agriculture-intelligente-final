<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CropType extends Model
{
    use HasFactory;

    protected $fillable = [
        'name_fr',
        'name_ar',
        'slug',
        'base_water_requirement',
        'optimal_temp_min',
        'optimal_temp_max',
        'growing_season',
    ];

    public function cultures()
    {
        return $this->hasMany(Culture::class);
    }
}
