<?php

use App\Support\StoreContacts;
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
        Schema::table('stores', function (Blueprint $table) {
            $table->string('landing_domain')->nullable()->unique();
        });

        Schema::create('store_contacts', function (Blueprint $table) {
            $table->foreignId('store_id')->primary()->constrained('stores')->cascadeOnDelete();
            $table->string('phone_display')->nullable();
            $table->string('phone_tel')->nullable();
            $table->string('email')->nullable();
            $table->text('address')->nullable();
            $table->text('hours')->nullable();
            $table->string('maps_url', 2000)->nullable();
            $table->string('maps_embed', 2000)->nullable();
        });

        $settings = DB::table('merchant_settings')
            ->whereNotNull('host_promo')
            ->where('host_promo', '!=', '')
            ->get(['merchant_id', 'host_promo']);

        foreach ($settings as $row) {
            $storeId = DB::table('stores')
                ->where('merchant_id', $row->merchant_id)
                ->orderBy('id')
                ->value('id');

            if ($storeId === null) {
                continue;
            }

            DB::table('stores')->where('id', $storeId)->update([
                'landing_domain' => $row->host_promo,
            ]);
        }

        $sites = DB::table('merchant_sites')->get(['merchant_id', 'content']);
        $contactsByMerchant = [];

        foreach ($sites as $site) {
            $content = json_decode((string) $site->content, true);
            $contactsByMerchant[$site->merchant_id] = StoreContacts::fromPromoContent(is_array($content) ? $content : []);
        }

        foreach (DB::table('stores')->get(['id', 'merchant_id']) as $store) {
            $contacts = $contactsByMerchant[$store->merchant_id] ?? StoreContacts::defaults();

            DB::table('store_contacts')->updateOrInsert(
                ['store_id' => $store->id],
                $contacts,
            );
        }

        Schema::table('merchant_settings', function (Blueprint $table) {
            $table->dropUnique(['host_promo']);
            $table->dropColumn('host_promo');
        });
    }

    public function down(): void
    {
        Schema::table('merchant_settings', function (Blueprint $table) {
            $table->string('host_promo')->nullable()->unique();
        });

        $stores = DB::table('stores')
            ->whereNotNull('landing_domain')
            ->orderBy('id')
            ->get(['merchant_id', 'landing_domain']);

        foreach ($stores as $store) {
            DB::table('merchant_settings')
                ->where('merchant_id', $store->merchant_id)
                ->whereNull('host_promo')
                ->update(['host_promo' => $store->landing_domain]);
        }

        Schema::dropIfExists('store_contacts');

        Schema::table('stores', function (Blueprint $table) {
            $table->dropUnique(['landing_domain']);
            $table->dropColumn('landing_domain');
        });
    }
};
