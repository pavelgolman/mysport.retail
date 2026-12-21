<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\MerchantSettings;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MerchantSettings>
 */
class MerchantSettingsFactory extends Factory
{
    protected $model = MerchantSettings::class;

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
            'host_promo' => fake()->unique()->domainName(),
            'host_shop' => fake()->unique()->domainName(),
            'currency' => 'UAH',
        ];
    }
}
