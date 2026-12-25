<?php

namespace Database\Factories;

use App\Models\Store;
use App\Models\StoreDeliverySettings;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StoreDeliverySettings>
 */
class StoreDeliverySettingsFactory extends Factory
{
    protected $model = StoreDeliverySettings::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'store_id' => fn () => Store::withoutEvents(
                fn () => Store::factory()->create()->id,
            ),
            'delivery_novaposhta' => false,
            'delivery_meest' => false,
            'delivery_ukrposhta' => false,
            'delivery_pickup' => false,
            'novaposhta_api_key' => null,
            'ukrposhta_bearer' => null,
            'meest_login' => null,
            'meest_password' => null,
        ];
    }
}
