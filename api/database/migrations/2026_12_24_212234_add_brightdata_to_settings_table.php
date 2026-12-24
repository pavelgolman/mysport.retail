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
        Schema::table('settings', function (Blueprint $table) {
            $table->text('brightdata_api_key')->nullable()->after('telegram_dev_auth');
            $table->string('brightdata_zone')->nullable()->after('brightdata_api_key');
            $table->string('brightdata_country', 2)->nullable()->default('ua')->after('brightdata_zone');
        });
    }

    public function down(): void
    {
        Schema::table('settings', function (Blueprint $table) {
            $table->dropColumn(['brightdata_api_key', 'brightdata_zone', 'brightdata_country']);
        });
    }
};
