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
        Schema::table('materials', function (Blueprint $table) {
            // Add new columns for enhanced material information
            if (!Schema::hasColumn('materials', 'specifications_fr')) {
                $table->text('specifications_fr')->nullable()->after('description_ar');
            }
            if (!Schema::hasColumn('materials', 'image_url')) {
                $table->string('image_url')->nullable()->after('image_path');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('materials', function (Blueprint $table) {
            $table->dropColumn(['specifications_fr', 'image_url']);
        });
    }
};
