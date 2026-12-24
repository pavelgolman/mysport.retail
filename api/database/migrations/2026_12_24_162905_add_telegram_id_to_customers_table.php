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
        Schema::table('customers', function (Blueprint $table) {
            $table->unsignedBigInteger('telegram_id')->nullable()->after('phone');
            $table->string('telegram_username')->nullable()->after('telegram_id');
            $table->unique(['merchant_id', 'telegram_id']);
        });
    }

    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->dropUnique(['merchant_id', 'telegram_id']);
            $table->dropColumn(['telegram_id', 'telegram_username']);
        });
    }
};
