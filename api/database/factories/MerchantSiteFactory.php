<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\MerchantSite;
use App\Support\PromoSiteContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MerchantSite>
 */
class MerchantSiteFactory extends Factory
{
    protected $model = MerchantSite::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $merchantId = Merchant::withoutEvents(
            fn () => Merchant::factory()->create()->id,
        );

        return [
            'merchant_id' => $merchantId,
            'content' => PromoSiteContent::defaults(),
        ];
    }
}
