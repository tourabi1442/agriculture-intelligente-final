<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Culture extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'crop_type_id',
        'surface',
        'plantation_date',
        'status',
        'last_watered_at',
    ];

    protected $casts = [
        'plantation_date' => 'date',
        'last_watered_at' => 'datetime',
        'surface' => 'decimal:2',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function cropType()
    {
        return $this->belongsTo(CropType::class);
    }

    public function irrigations()
    {
        return $this->hasMany(Irrigation::class);
    }
}
