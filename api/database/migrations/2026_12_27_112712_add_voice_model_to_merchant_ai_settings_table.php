<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('merchant_ai_settings', function (Blueprint $table) {
            $table->string('voice_model')->default('gpt-4o-mini');
        });

        DB::table('merchant_ai_settings')
            ->where('provider', 'anthropic')
            ->update(['voice_model' => 'claude-haiku-5-5']);
    }

    public function down(): void
    {
        Schema::table('merchant_ai_settings', function (Blueprint $table) {
            $table->dropColumn('voice_model');
        });
    }
};
