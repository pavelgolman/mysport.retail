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
            'proxy_url' => 'http://user:pass@127.0.0.1:8080',
        ];
    }
}
