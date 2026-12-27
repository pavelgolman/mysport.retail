<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('merchant_ai_settings')
            ->whereIn('model', ['claude-sonnet-4-5', 'claude-sonnet-4-5-20250929'])
            ->update(['model' => 'claude-sonnet-5-6']);
    }

    public function down(): void
    {
        DB::table('merchant_ai_settings')
            ->where('model', 'claude-sonnet-5-6')
            ->update(['model' => 'claude-sonnet-4-5']);
    }
};
