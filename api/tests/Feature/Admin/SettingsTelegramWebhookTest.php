<?php

namespace Tests\Feature\Admin;

use App\Models\Admin;
use App\Models\Settings;
use App\Support\BusinessTelegram;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SettingsTelegramWebhookTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_register_and_check_business_webhook(): void
    {
        config(['app.url' => 'https://api.retail.mysport.global']);

        Http::fake([
            'https://api.telegram.org/*' => Http::sequence()
                ->push(['ok' => true, 'result' => true])
                ->push([
                    'ok' => true,
                    'result' => [
                        'url' => 'https://api.retail.mysport.global/api/telegram/business/webhook',
                        'pending_update_count' => 0,
                    ],
                ])
                ->push([
                    'ok' => true,
                    'result' => [
                        'url' => 'https://api.retail.mysport.global/api/telegram/business/webhook',
                        'pending_update_count' => 2,
                        'last_error_message' => null,
                    ],
                ]),
        ]);

        Settings::current()->update([
            'telegram_bot_name' => 'DemoBusinessBot',
            'telegram_bot_token' => '123456:TEST-BUSINESS-BOT',
        ]);

        $token = $this->adminToken();
        $expected = BusinessTelegram::webhookUrl();

        $this->withToken($token)
            ->postJson('/api/admin/settings/telegram/webhook')
            ->assertOk()
            ->assertJsonPath('expected_url', $expected);

        $this->withToken($token)
            ->getJson('/api/admin/settings/telegram/webhook')
            ->assertOk()
            ->assertJsonPath('pending_update_count', 2)
            ->assertJsonPath('expected_url', $expected);
    }

    public function test_register_webhook_requires_bot_token(): void
    {
        $token = $this->adminToken();

        $this->withToken($token)
            ->postJson('/api/admin/settings/telegram/webhook')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['telegram_bot_token']);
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
