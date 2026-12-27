<?php

namespace Tests\Feature\Telegram;

use App\Models\Store;
use App\Support\StoreTelegram;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class StoreWebhookTest extends TestCase
{
    use RefreshDatabase;

    public function test_webhook_replies_with_ukrainian_welcome(): void
    {
        Http::fake([
            'https://api.telegram.org/*' => Http::response(['ok' => true, 'result' => []], 200),
        ]);

        $store = Store::factory()->create([
            'telegram_bot_name' => 'BudynokTkanynBot',
            'telegram_bot_token' => '123:STORE-TOKEN',
        ]);

        $this->withHeaders([
            'X-Telegram-Bot-Api-Secret-Token' => StoreTelegram::webhookSecret($store),
        ])->postJson("/api/telegram/stores/{$store->id}/webhook", [
            'update_id' => 1,
            'message' => [
                'message_id' => 10,
                'chat' => ['id' => 555, 'type' => 'private'],
                'text' => '/start',
            ],
        ])->assertOk()
            ->assertJsonPath('ok', true);

        Http::assertSent(function ($request) {
            $html = (string) data_get($request, 'rich_message.html', '');

            return str_contains($request->url(), '/bot123:STORE-TOKEN/sendRichMessage')
                && $request['chat_id'] === 555
                && str_contains($html, 'Ласкаво просимо до Будинку Тканин')
                && str_contains($html, 'кнопку');
        });
    }

    public function test_webhook_falls_back_to_plain_message_when_rich_send_fails(): void
    {
        Http::fake(function ($request) {
            if (str_contains($request->url(), '/sendRichMessage')) {
                return Http::response(['ok' => false, 'description' => 'method not found'], 400);
            }

            return Http::response(['ok' => true, 'result' => []], 200);
        });

        $store = Store::factory()->create([
            'telegram_bot_name' => 'BudynokTkanynBot',
            'telegram_bot_token' => '123:STORE-TOKEN',
        ]);

        $this->withHeaders([
            'X-Telegram-Bot-Api-Secret-Token' => StoreTelegram::webhookSecret($store),
        ])->postJson("/api/telegram/stores/{$store->id}/webhook", [
            'update_id' => 1,
            'message' => [
                'message_id' => 10,
                'chat' => ['id' => 555, 'type' => 'private'],
                'text' => '/start',
            ],
        ])->assertOk();

        Http::assertSent(function ($request) {
            return str_contains($request->url(), '/sendMessage')
                && ($request['text'] ?? '') === StoreTelegram::WELCOME;
        });
    }

    public function test_webhook_rejects_invalid_secret(): void
    {
        $store = Store::factory()->create([
            'telegram_bot_token' => '123:STORE-TOKEN',
        ]);

        $this->withHeaders([
            'X-Telegram-Bot-Api-Secret-Token' => 'wrong-secret',
        ])->postJson("/api/telegram/stores/{$store->id}/webhook", [
            'message' => ['chat' => ['id' => 1]],
        ])->assertForbidden();
    }
}
