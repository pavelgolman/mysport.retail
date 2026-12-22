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
        Schema::table('stores', function (Blueprint $table) {
            $table->string('theme')->default('nest');
        });
    }

    public function down(): void
    {
        Schema::table('stores', function (Blueprint $table) {
            $table->dropColumn('theme');
        });
    }
};
