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
        Schema::create('prices', function (Blueprint $table) {
            $table->id();
            $table->string('product_name_fr');
            $table->string('product_name_ar');
            $table->string('slug')->unique();
            $table->string('category'); // 'Légumes', 'Fruits', 'Céréales'
            $table->decimal('current_price', 8, 2); // in MAD
            $table->string('unit')->default('kg'); // 'kg', 'quintal' (100kg), 'tonne'
            $table->string('region')->default('National'); // 'Casablanca', 'Agadir', 'Meknès', etc.
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('prices');
    }
};
