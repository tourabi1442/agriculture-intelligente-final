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
        Schema::create('tools', function (Blueprint $table) {
            $table->id();
            $table->string('name_fr');
            $table->string('name_ar');
            $table->string('slug')->unique();
            $table->text('description_fr')->nullable();
            $table->text('description_ar')->nullable();
            $table->text('specifications_fr')->nullable(); // Technical specifications
            $table->string('category'); // 'Outils Manuels', 'Outils Électriques', 'Équipement Protection', 'Mesure & Contrôle', 'Petits Équipements'
            $table->decimal('price', 10, 2); // Price in MAD
            $table->string('unit')->default('Jour'); // 'Jour', 'Semaine', 'Mois', 'Unité'
            $table->boolean('is_available')->default(true);
            $table->string('image_url')->nullable(); // URL to tool image
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tools');
    }
};
