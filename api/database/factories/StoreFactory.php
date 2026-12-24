<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\Store;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Store>
 */
class StoreFactory extends Factory
{
    protected $model = Store::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'merchant_id' => Merchant::factory(),
            'domain' => fake()->unique()->domainName(),
            'landing_domain' => null,
            'name' => fake()->company(),
            'theme' => 'nest',
            'telegram_bot_name' => null,
            'telegram_bot_token' => null,
            'telegram_dev_auth' => false,
        ];
    }
}
