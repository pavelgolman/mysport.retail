<?php

namespace Database\Seeders;

use App\Models\Settings;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = Settings::current();

        if (! filled($settings->telegram_bot_name)) {
            $settings->forceFill([
                'telegram_bot_name' => 'demobusinessbot',
            ])->save();
        }
    }
}
