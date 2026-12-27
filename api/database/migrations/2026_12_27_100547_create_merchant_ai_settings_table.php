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
        Schema::create('merchant_ai_settings', function (Blueprint $table) {
            $table->foreignId('merchant_id')->primary()->constrained('merchants')->cascadeOnDelete();
            $table->boolean('enabled')->default(false);
            $table->string('provider')->default('openai');
            $table->string('model')->default('gpt-4o-mini');
            $table->text('api_key')->nullable();
            $table->text('embedding_api_key')->nullable();
            $table->text('instructions')->nullable();
        });

        $nowMerchants = DB::table('merchants')->pluck('id');

        foreach ($nowMerchants as $merchantId) {
            DB::table('merchant_ai_settings')->insert([
                'merchant_id' => $merchantId,
                'enabled' => false,
                'provider' => 'openai',
                'model' => 'gpt-4o-mini',
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('merchant_ai_settings');
    }
};
