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
        Schema::create('merchants', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('name');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('merchants');
    }
};
