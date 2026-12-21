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
        Schema::create('merchant_settings', function (Blueprint $table) {
            $table->foreignId('merchant_id')->primary()->constrained('merchants')->cascadeOnDelete();
            $table->string('host_promo')->nullable()->unique();
            $table->string('host_shop')->nullable()->unique();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('merchant_settings');
    }
};
