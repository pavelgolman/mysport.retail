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
            $table->string('telegram_bot_name')->nullable()->unique()->after('theme');
            $table->text('telegram_bot_token')->nullable()->after('telegram_bot_name');
            $table->boolean('telegram_dev_auth')->default(false)->after('telegram_bot_token');
        });
    }

    public function down(): void
    {
        Schema::table('stores', function (Blueprint $table) {
            $table->dropUnique(['telegram_bot_name']);
            $table->dropColumn(['telegram_bot_name', 'telegram_bot_token', 'telegram_dev_auth']);
        });
    }
};
