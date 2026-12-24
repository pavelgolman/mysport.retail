<?php

namespace Tests\Feature\Admin;

use App\Models\Admin;
use App\Models\Settings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_read_and_update_business_telegram_settings(): void
    {
        $token = $this->adminToken();

        $this->withToken($token)
            ->getJson('/api/admin/settings')
            ->assertOk()
            ->assertJsonPath('telegram_bot_name', null)
            ->assertJsonPath('telegram_bot_token_set', false)
            ->assertJsonPath('telegram_dev_auth', false)
            ->assertJsonPath('brightdata_api_key_set', false)
            ->assertJsonPath('brightdata_zone', null)
            ->assertJsonPath('brightdata_country', 'ua')
            ->assertJsonMissingPath('telegram_bot_token')
            ->assertJsonMissingPath('brightdata_api_key');

        $this->withToken($token)
            ->putJson('/api/admin/settings', [
                'telegram_bot_name' => '@DemoBusinessBot',
                'telegram_bot_token' => '123456:TEST-BUSINESS-BOT',
                'telegram_dev_auth' => true,
                'brightdata_api_key' => 'testing-brightdata-key',
                'brightdata_zone' => 'web_unlocker1',
                'brightdata_country' => 'UA',
            ])
            ->assertOk()
            ->assertJsonPath('telegram_bot_name', 'DemoBusinessBot')
            ->assertJsonPath('telegram_bot_token_set', true)
            ->assertJsonPath('telegram_dev_auth', true)
            ->assertJsonPath('brightdata_api_key_set', true)
            ->assertJsonPath('brightdata_zone', 'web_unlocker1')
            ->assertJsonPath('brightdata_country', 'ua')
            ->assertJsonMissingPath('telegram_bot_token')
            ->assertJsonMissingPath('brightdata_api_key');

        $this->assertSame('123456:TEST-BUSINESS-BOT', Settings::current()->telegram_bot_token);
        $this->assertSame('testing-brightdata-key', Settings::current()->brightdata_api_key);

        $this->withToken($token)
            ->putJson('/api/admin/settings', [
                'telegram_bot_name' => 'DemoBusinessBot',
                'telegram_dev_auth' => false,
            ])
            ->assertOk()
            ->assertJsonPath('telegram_bot_token_set', true)
            ->assertJsonPath('telegram_dev_auth', false)
            ->assertJsonPath('brightdata_api_key_set', true)
            ->assertJsonPath('brightdata_zone', 'web_unlocker1');
    }

    public function test_guest_cannot_read_settings(): void
    {
        $this->getJson('/api/admin/settings')->assertUnauthorized();
    }

    private function adminToken(): string
    {
        $admin = Admin::factory()->create();

        return $this->postJson('/api/admin/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->json('access_token');
    }
}
