<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('crop_types', function (Blueprint $table) {
            $table->id();
            $table->string('name_fr'); // e.g. "Blé", "Olive", "Tomate"
            $table->string('name_ar'); // e.g. "قمح", "زيتون", "طماطم"
            $table->string('slug')->unique(); // e.g. "ble", "olive", "tomate"
            $table->decimal('base_water_requirement', 5, 2); // in mm/day (liters/m² per day)
            $table->decimal('optimal_temp_min', 4, 1)->nullable(); // optimal min temp in °C
            $table->decimal('optimal_temp_max', 4, 1)->nullable(); // optimal max temp in °C
            $table->string('growing_season')->nullable(); // e.g. "Printemps", "Automne"
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crop_types');
    }
};
