<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Portable schema for SQLite now and PostgreSQL later.
     */
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('telegram_bot_name')->nullable();
            $table->text('telegram_bot_token')->nullable();
            $table->boolean('telegram_dev_auth')->default(false);
            $table->timestamps();
        });

        $botName = env('BUSINESS_TELEGRAM_BOT_NAME');
        $botToken = env('BUSINESS_TELEGRAM_BOT_TOKEN');

        DB::table('settings')->insert([
            'id' => 1,
            'telegram_bot_name' => is_string($botName) && trim($botName) !== '' ? ltrim(trim($botName), '@') : null,
            'telegram_bot_token' => is_string($botToken) && trim($botToken) !== '' ? $botToken : null,
            'telegram_dev_auth' => filter_var(env('BUSINESS_TELEGRAM_DEV_AUTH', false), FILTER_VALIDATE_BOOLEAN),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
