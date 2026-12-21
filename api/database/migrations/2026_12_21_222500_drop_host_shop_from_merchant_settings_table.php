<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('merchant_settings', 'host_shop')) {
            return;
        }

        Schema::table('merchant_settings', function (Blueprint $table) {
            $table->dropColumn('host_shop');
        });
    }

    public function down(): void
    {
        if (Schema::hasColumn('merchant_settings', 'host_shop')) {
            return;
        }

        Schema::table('merchant_settings', function (Blueprint $table) {
            $table->string('host_shop')->nullable()->unique();
        });
    }
};
