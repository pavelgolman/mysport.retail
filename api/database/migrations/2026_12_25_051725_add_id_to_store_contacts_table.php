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
        Schema::disableForeignKeyConstraints();

        Schema::create('store_contacts_new', function (Blueprint $table) {
            $table->id();
            $table->foreignId('store_id')->constrained('stores')->cascadeOnDelete();
            $table->string('phone_display')->nullable();
            $table->string('phone_tel')->nullable();
            $table->string('email')->nullable();
            $table->text('address')->nullable();
            $table->text('hours')->nullable();
            $table->string('maps_url', 2000)->nullable();
            $table->string('maps_embed', 2000)->nullable();
        });

        foreach (DB::table('store_contacts')->orderBy('store_id')->get() as $row) {
            DB::table('store_contacts_new')->insert([
                'store_id' => $row->store_id,
                'phone_display' => $row->phone_display,
                'phone_tel' => $row->phone_tel,
                'email' => $row->email,
                'address' => $row->address,
                'hours' => $row->hours,
                'maps_url' => $row->maps_url,
                'maps_embed' => $row->maps_embed,
            ]);
        }

        Schema::drop('store_contacts');
        Schema::rename('store_contacts_new', 'store_contacts');

        Schema::create('order_deliveries', function (Blueprint $table) {
            $table->foreignId('order_id')->primary()->constrained('orders')->cascadeOnDelete();
            $table->string('delivery_method', 32)->nullable();
            $table->foreignId('store_contact_id')->nullable()->constrained('store_contacts')->nullOnDelete();
            $table->string('delivery_city')->nullable();
            $table->string('delivery_city_ref', 64)->nullable();
            $table->string('delivery_point')->nullable();
            $table->string('delivery_point_ref', 64)->nullable();
            $table->string('delivery_address')->nullable();
        });

        if (Schema::hasColumn('orders', 'delivery_method')) {
            foreach (DB::table('orders')->orderBy('id')->get() as $order) {
                if ($order->delivery_method === null
                    && $order->delivery_city === null
                    && $order->delivery_point === null
                    && $order->delivery_address === null) {
                    continue;
                }

                $contactId = null;

                if ($order->delivery_method === 'pickup') {
                    $contactId = DB::table('store_contacts')
                        ->where('store_id', $order->store_id)
                        ->orderBy('id')
                        ->value('id');
                }

                DB::table('order_deliveries')->insert([
                    'order_id' => $order->id,
                    'delivery_method' => $order->delivery_method,
                    'store_contact_id' => $contactId,
                    'delivery_city' => $order->delivery_city,
                    'delivery_city_ref' => $order->delivery_city_ref,
                    'delivery_point' => $order->delivery_point,
                    'delivery_point_ref' => $order->delivery_point_ref,
                    'delivery_address' => $order->delivery_address,
                ]);
            }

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

        Schema::enableForeignKeyConstraints();
    }

    public function down(): void
    {
        Schema::disableForeignKeyConstraints();

        Schema::table('orders', function (Blueprint $table) {
            $table->string('delivery_method', 32)->nullable()->after('phone');
            $table->string('delivery_city')->nullable()->after('delivery_method');
            $table->string('delivery_city_ref', 64)->nullable()->after('delivery_city');
            $table->string('delivery_point')->nullable()->after('delivery_city_ref');
            $table->string('delivery_point_ref', 64)->nullable()->after('delivery_point');
            $table->string('delivery_address')->nullable()->after('delivery_point_ref');
        });

        foreach (DB::table('order_deliveries')->orderBy('order_id')->get() as $delivery) {
            DB::table('orders')->where('id', $delivery->order_id)->update([
                'delivery_method' => $delivery->delivery_method,
                'delivery_city' => $delivery->delivery_city,
                'delivery_city_ref' => $delivery->delivery_city_ref,
                'delivery_point' => $delivery->delivery_point,
                'delivery_point_ref' => $delivery->delivery_point_ref,
                'delivery_address' => $delivery->delivery_address,
            ]);
        }

        Schema::dropIfExists('order_deliveries');

        Schema::create('store_contacts_old', function (Blueprint $table) {
            $table->foreignId('store_id')->primary()->constrained('stores')->cascadeOnDelete();
            $table->string('phone_display')->nullable();
            $table->string('phone_tel')->nullable();
            $table->string('email')->nullable();
            $table->text('address')->nullable();
            $table->text('hours')->nullable();
            $table->string('maps_url', 2000)->nullable();
            $table->string('maps_embed', 2000)->nullable();
        });

        $seen = [];

        foreach (DB::table('store_contacts')->orderBy('id')->get() as $row) {
            if (isset($seen[$row->store_id])) {
                continue;
            }

            $seen[$row->store_id] = true;

            DB::table('store_contacts_old')->insert([
                'store_id' => $row->store_id,
                'phone_display' => $row->phone_display,
                'phone_tel' => $row->phone_tel,
                'email' => $row->email,
                'address' => $row->address,
                'hours' => $row->hours,
                'maps_url' => $row->maps_url,
                'maps_embed' => $row->maps_embed,
            ]);
        }

        Schema::drop('store_contacts');
        Schema::rename('store_contacts_old', 'store_contacts');

        Schema::enableForeignKeyConstraints();
    }
};
