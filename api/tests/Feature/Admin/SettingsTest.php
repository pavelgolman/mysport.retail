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
            ->assertJsonPath('proxy_url_set', false)
            ->assertJsonMissingPath('telegram_bot_token')
            ->assertJsonMissingPath('proxy_url');

        $this->withToken($token)
            ->putJson('/api/admin/settings', [
                'telegram_bot_name' => '@DemoBusinessBot',
                'telegram_bot_token' => '123456:TEST-BUSINESS-BOT',
                'telegram_dev_auth' => true,
                'proxy_url' => 'http://user:pass@127.0.0.1:8080',
            ])
            ->assertOk()
            ->assertJsonPath('telegram_bot_name', 'DemoBusinessBot')
            ->assertJsonPath('telegram_bot_token_set', true)
            ->assertJsonPath('telegram_dev_auth', true)
            ->assertJsonPath('proxy_url_set', true)
            ->assertJsonMissingPath('telegram_bot_token')
            ->assertJsonMissingPath('proxy_url');

        $this->assertSame('123456:TEST-BUSINESS-BOT', Settings::current()->telegram_bot_token);
        $this->assertSame('http://user:pass@127.0.0.1:8080', Settings::current()->proxy_url);

        $this->withToken($token)
            ->putJson('/api/admin/settings', [
                'telegram_bot_name' => 'DemoBusinessBot',
                'telegram_dev_auth' => false,
            ])
            ->assertOk()
            ->assertJsonPath('telegram_bot_token_set', true)
            ->assertJsonPath('telegram_dev_auth', false)
            ->assertJsonPath('proxy_url_set', true);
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
