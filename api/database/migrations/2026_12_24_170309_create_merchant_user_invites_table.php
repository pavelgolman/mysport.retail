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
        Schema::create('merchant_user_invites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('merchant_user_id')->constrained('merchant_users')->cascadeOnDelete();
            $table->string('code', 64)->unique();
            $table->timestamp('used_at')->nullable();
            $table->unsignedBigInteger('used_telegram_id')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('merchant_user_invites');
    }
};
