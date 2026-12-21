<?php

use App\Models\Merchant;
use App\Support\PromoSiteContent;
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
        Schema::create('merchant_sites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('merchant_id')->unique()->constrained('merchants')->cascadeOnDelete();
            $table->json('content');
            $table->timestamps();
        });

        $defaults = json_encode(PromoSiteContent::defaults(), JSON_UNESCAPED_UNICODE);
        $now = now();

        Merchant::query()->orderBy('id')->each(function (Merchant $merchant) use ($defaults, $now): void {
            DB::table('merchant_sites')->insert([
                'merchant_id' => $merchant->id,
                'content' => $defaults,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('merchant_sites');
    }
};
