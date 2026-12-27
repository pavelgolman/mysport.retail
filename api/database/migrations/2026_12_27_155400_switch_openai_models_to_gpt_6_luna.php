<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('merchant_ai_settings')
            ->where('model', 'gpt-4o-mini')
            ->update(['model' => 'gpt-6-luna']);

        DB::table('merchant_ai_settings')
            ->where('voice_model', 'gpt-4o-mini')
            ->update(['voice_model' => 'gpt-6-luna']);
    }

    public function down(): void
    {
        DB::table('merchant_ai_settings')
            ->where('model', 'gpt-6-luna')
            ->update(['model' => 'gpt-4o-mini']);

        DB::table('merchant_ai_settings')
            ->where('voice_model', 'gpt-6-luna')
            ->update(['voice_model' => 'gpt-4o-mini']);
    }
};
