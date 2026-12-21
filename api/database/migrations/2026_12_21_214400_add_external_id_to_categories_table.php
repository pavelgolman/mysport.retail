<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Portable schema for SQLite now and PostgreSQL later.
     */
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->string('external_id')->nullable();
            $table->unique(['store_id', 'external_id']);
        });
    }

    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->dropUnique(['store_id', 'external_id']);
            $table->dropColumn('external_id');
        });
    }
};
