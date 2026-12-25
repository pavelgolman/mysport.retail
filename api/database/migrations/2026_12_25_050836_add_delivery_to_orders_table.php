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
        Schema::table('orders', function (Blueprint $table) {
            $table->string('delivery_method', 32)->nullable()->after('phone');
            $table->string('delivery_city')->nullable()->after('delivery_method');
            $table->string('delivery_city_ref', 64)->nullable()->after('delivery_city');
            $table->string('delivery_point')->nullable()->after('delivery_city_ref');
            $table->string('delivery_point_ref', 64)->nullable()->after('delivery_point');
            $table->string('delivery_address')->nullable()->after('delivery_point_ref');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'delivery_method',
                'delivery_city',
                'delivery_city_ref',
                'delivery_point',
                'delivery_point_ref',
                'delivery_address',
            ]);
        });
    }
};
