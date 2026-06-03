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
        Schema::create('irrigations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('culture_id')->constrained()->onDelete('cascade');
            $table->decimal('water_quantity', 8, 2); // recommended liters/m² (mm)
            $table->date('scheduled_date');
            $table->string('status')->default('Scheduled'); // 'Scheduled', 'Completed', 'Cancelled'
            $table->boolean('is_smart_adjusted')->default(false); // adjusted based on rain forecast
            $table->decimal('rain_forecast_mm', 5, 2)->default(0.00); // rain forecast in mm
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('irrigations');
    }
};
