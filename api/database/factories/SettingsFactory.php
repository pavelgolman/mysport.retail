<?php

namespace Database\Factories;

use App\Models\Settings;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Settings>
 */
class SettingsFactory extends Factory
{
    protected $model = Settings::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'telegram_bot_name' => 'DemoBusinessBot',
            'telegram_bot_token' => '123456:TEST-BUSINESS-BOT',
            'telegram_dev_auth' => false,
            'brightdata_api_key' => 'testing-brightdata-key',
            'brightdata_zone' => 'testing-unlocker',
            'brightdata_country' => 'ua',
        ];
    }
}
