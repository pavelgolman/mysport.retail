<?php

namespace Tests\Feature\Telegram;

use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use App\Support\StoreTelegram;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class StoreClaudeWebhookTest extends TestCase
{
    use RefreshDatabase;

    public function test_retired_claude_model_is_replaced_and_thinking_blocks_are_kept_in_tool_loop(): void
    {
        $anthropicCalls = 0;

        Http::fake(function ($request) use (&$anthropicCalls) {
            if (str_contains($request->url(), 'api.anthropic.com/v1/messages')) {
                $anthropicCalls++;
                $messages = $request['messages'] ?? [];
                $hasToolResult = collect($messages)->contains(function ($message) {
                    $content = $message['content'] ?? null;

                    return is_array($content) && collect($content)->contains(fn ($block) => ($block['type'] ?? '') === 'tool_result');
                });

                if (! $hasToolResult) {
                    return Http::response([
                        'content' => [
                            [
                                'type' => 'thinking',
                                'thinking' => '',
                                'signature' => 'sig-1',
                            ],
                            [
                                'type' => 'tool_use',
                                'id' => 'toolu_1',
                                'name' => 'search_products',
                                'input' => ['query' => 'льон'],
                            ],
                        ],
                    ]);
                }

                return Http::response([
                    'content' => [
                        [
                            'type' => 'thinking',
                            'thinking' => '',
                            'signature' => 'sig-2',
                        ],
                        [
                            'type' => 'text',
                            'text' => 'Є льон натуральний, 250.00 UAH.',
                        ],
                    ],
                ]);
            }

            return Http::response(['ok' => true, 'result' => []], 200);
        });

        $store = $this->readyClaudeStore();
        $product = Product::factory()->create([
            'store_id' => $store->id,
            'name' => 'Льон натуральний',
            'description' => 'Легка тканина',
        ]);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'price' => 250,
            'quantity' => 4,
            'sold' => 0,
        ]);

        $this->postWebhook($store, 'Покажіть льон')->assertOk();

        $this->assertSame(2, $anthropicCalls);

        Http::assertSent(function ($request) {
            return str_contains($request->url(), 'api.anthropic.com/v1/messages')
                && ($request['model'] ?? '') === 'claude-sonnet-5-6';
        });

        Http::assertSent(function ($request) {
            if (! str_contains($request->url(), 'api.anthropic.com/v1/messages')) {
                return false;
            }

            $assistant = collect($request['messages'] ?? [])->first(
                fn ($message) => ($message['role'] ?? '') === 'assistant' && is_array($message['content'] ?? null),
            );

            return is_array($assistant)
                && ($assistant['content'][0]['type'] ?? '') === 'thinking'
                && ($assistant['content'][0]['signature'] ?? '') === 'sig-1'
                && ($assistant['content'][1]['type'] ?? '') === 'tool_use';
        });

        Http::assertSent(function ($request) {
            return str_contains($request->url(), '/sendRichMessage')
                && str_contains((string) data_get($request, 'rich_message.html', ''), 'Є льон натуральний, 250.00 UAH.');
        });
    }

    private function readyClaudeStore(): Store
    {
        $store = Store::factory()->create([
            'name' => 'Будинок Тканин',
            'telegram_bot_name' => 'BudynokTkanynBot',
            'telegram_bot_token' => '123:STORE-TOKEN',
        ]);

        $store->merchant->aiSettings->forceFill([
            'enabled' => true,
            'provider' => 'anthropic',
            'model' => 'claude-sonnet-4-5',
            'api_key' => 'sk-ant-test',
        ])->save();

        return $store->fresh(['merchant.aiSettings', 'merchant.settings']);
    }

    private function postWebhook(Store $store, string $text)
    {
        return $this->withHeaders([
            'X-Telegram-Bot-Api-Secret-Token' => StoreTelegram::webhookSecret($store),
        ])->postJson("/api/telegram/stores/{$store->id}/webhook", [
            'update_id' => 1,
            'message' => [
                'message_id' => 10,
                'chat' => ['id' => 555, 'type' => 'private'],
                'text' => $text,
            ],
        ]);
    }
}
