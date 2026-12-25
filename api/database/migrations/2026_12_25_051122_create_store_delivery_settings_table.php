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
        Schema::create('store_delivery_settings', function (Blueprint $table) {
            $table->foreignId('store_id')->primary()->constrained('stores')->cascadeOnDelete();
            $table->boolean('delivery_novaposhta')->default(false);
            $table->boolean('delivery_meest')->default(false);
            $table->boolean('delivery_ukrposhta')->default(false);
            $table->boolean('delivery_pickup')->default(false);
            $table->text('novaposhta_api_key')->nullable();
            $table->text('ukrposhta_bearer')->nullable();
            $table->string('meest_login')->nullable();
            $table->text('meest_password')->nullable();
        });

        foreach (DB::table('stores')->pluck('id') as $storeId) {
            DB::table('store_delivery_settings')->insert([
                'store_id' => $storeId,
                'delivery_novaposhta' => false,
                'delivery_meest' => false,
                'delivery_ukrposhta' => false,
                'delivery_pickup' => false,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('store_delivery_settings');
    }
};
