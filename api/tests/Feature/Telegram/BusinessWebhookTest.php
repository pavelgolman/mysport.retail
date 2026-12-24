<?php

namespace Tests\Feature\Telegram;

use App\Support\BusinessTelegram;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusinessWebhookTest extends TestCase
{
    use RefreshDatabase;

    public function test_webhook_accepts_valid_secret(): void
    {
        $this->withHeaders([
            'X-Telegram-Bot-Api-Secret-Token' => BusinessTelegram::webhookSecret(),
        ])->postJson('/api/telegram/business/webhook', [
            'update_id' => 1,
            'message' => [
                'message_id' => 10,
                'chat' => ['id' => 555, 'type' => 'private'],
                'text' => '/start',
            ],
        ])->assertOk()
            ->assertJsonPath('ok', true);
    }

    public function test_webhook_rejects_invalid_secret(): void
    {
        $this->withHeaders([
            'X-Telegram-Bot-Api-Secret-Token' => 'wrong-secret',
        ])->postJson('/api/telegram/business/webhook', [
            'message' => ['chat' => ['id' => 1]],
        ])->assertForbidden();
    }
}
