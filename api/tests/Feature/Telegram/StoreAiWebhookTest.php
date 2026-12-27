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

class StoreAiWebhookTest extends TestCase
{
    use RefreshDatabase;

    public function test_start_uses_ai_welcome_when_consultant_is_ready(): void
    {
        Http::fake([
            'https://api.telegram.org/*' => Http::response(['ok' => true, 'result' => []], 200),
        ]);

        $store = $this->readyStore();

        $this->postWebhook($store, '/start')->assertOk();

        Http::assertSent(function ($request) {
            $html = (string) data_get($request, 'rich_message.html', '');

            return str_contains($request->url(), '/sendRichMessage')
                && str_contains($html, 'консультант магазину')
                && str_contains($html, 'Пишіть сюди, надішліть голосове або до 3 фото — допоможу обрати товар, підкажу наявність, ціни та доставку.')
                && str_contains($html, 'кнопку «Магазин» біля поля вводу тексту');
        });
    }

    public function test_consultant_is_instructed_to_always_reply_in_ukrainian(): void
    {
        Http::fake(function ($request) {
            if (str_contains($request->url(), 'api.openai.com/v1/chat/completions')) {
                return Http::response([
                    'choices' => [[
                        'message' => [
                            'role' => 'assistant',
                            'content' => 'Так, допоможу обрати тканину.',
                        ],
                    ]],
                ]);
            }

            return Http::response(['ok' => true, 'result' => []], 200);
        });

        $store = $this->readyStore();

        $this->postWebhook($store, 'Здравствуйте, есть лён?')->assertOk();

        Http::assertSent(function ($request) {
            $system = collect($request['messages'] ?? [])->firstWhere('role', 'system');

            return str_contains($request->url(), 'api.openai.com/v1/chat/completions')
                && is_array($system)
                && str_contains((string) ($system['content'] ?? ''), 'Завжди відповідай українською')
                && str_contains((string) ($system['content'] ?? ''), 'навіть якщо клієнт пише іншою мовою')
                && str_contains((string) ($system['content'] ?? ''), 'Не перелічуй назви, ціни, наявність, склад і опис товарів');
        });
    }

    public function test_ai_consultant_searches_catalog_and_replies_with_product_card(): void
    {
        Http::fake(function ($request) {
            if (str_contains($request->url(), 'api.openai.com/v1/embeddings')) {
                return Http::response([
                    'data' => [
                        ['index' => 0, 'embedding' => [0.2, 0.1, 0.0]],
                    ],
                ]);
            }

            if (str_contains($request->url(), 'api.openai.com/v1/chat/completions')) {
                $messages = $request['messages'] ?? [];
                $hasToolResult = collect($messages)->contains(fn ($message) => ($message['role'] ?? '') === 'tool');

                if (! $hasToolResult) {
                    return Http::response([
                        'choices' => [[
                            'message' => [
                                'role' => 'assistant',
                                'content' => null,
                                'tool_calls' => [[
                                    'id' => 'call_1',
                                    'type' => 'function',
                                    'function' => [
                                        'name' => 'search_products',
                                        'arguments' => '{"query":"льон"}',
                                    ],
                                ]],
                            ],
                        ]],
                    ]);
                }

                return Http::response([
                    'choices' => [[
                        'message' => [
                            'role' => 'assistant',
                            'content' => 'Є льон натуральний, 250.00 UAH.',
                        ],
                    ]],
                ]);
            }

            return Http::response(['ok' => true, 'result' => []], 200);
        });

        $store = $this->readyStore();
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

        Http::assertSent(function ($request) {
            $html = (string) data_get($request, 'rich_message.html', '');

            return str_contains($request->url(), '/sendRichMessage')
                && str_contains($html, 'Є льон натуральний, 250.00 UAH.');
        });

        Http::assertSent(function ($request) use ($product) {
            $html = (string) data_get($request, 'rich_message.html', '');

            return str_contains($request->url(), '/sendRichMessage')
                && str_contains($html, 'Льон натуральний')
                && str_contains($html, '<table bordered striped>')
                && str_contains((string) data_get($request['reply_markup'] ?? [], 'inline_keyboard.0.0.url'), 'startapp=product_'.$product->id);
        });
    }

    public function test_found_products_are_sent_as_separate_cards(): void
    {
        Http::fake(function ($request) {
            if (str_contains($request->url(), 'api.openai.com/v1/embeddings')) {
                return Http::response([
                    'data' => [
                        ['index' => 0, 'embedding' => [0.2, 0.1, 0.0]],
                    ],
                ]);
            }

            if (str_contains($request->url(), 'api.openai.com/v1/chat/completions')) {
                $messages = $request['messages'] ?? [];
                $hasToolResult = collect($messages)->contains(fn ($message) => ($message['role'] ?? '') === 'tool');

                if (! $hasToolResult) {
                    return Http::response([
                        'choices' => [[
                            'message' => [
                                'role' => 'assistant',
                                'content' => null,
                                'tool_calls' => [[
                                    'id' => 'call_1',
                                    'type' => 'function',
                                    'function' => [
                                        'name' => 'search_products',
                                        'arguments' => '{"query":"тканина"}',
                                    ],
                                ]],
                            ],
                        ]],
                    ]);
                }

                return Http::response([
                    'choices' => [[
                        'message' => [
                            'role' => 'assistant',
                            'content' => "Ось кілька варіантів:\n1. Тканина пальтова - 350 UAH.\n2. Тканина поплін - 220 UAH.",
                        ],
                    ]],
                ]);
            }

            return Http::response(['ok' => true, 'result' => []], 200);
        });

        $store = $this->readyStore();
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        $names = [
            'Тканина пальтова двостороння',
            'Тканина Стрейч-Поплін бірюзовий',
            'Тканина батист жовтий',
            'Мереживне полотно тканина',
        ];

        foreach ($names as $name) {
            $product = Product::factory()->create([
                'store_id' => $store->id,
                'name' => $name,
                'description' => 'Тканина',
            ]);
            ProductStock::factory()->create([
                'product_id' => $product->id,
                'warehouse_id' => $warehouse->id,
                'price' => 250,
                'quantity' => 4,
                'sold' => 0,
            ]);
        }

        $this->postWebhook($store, 'Покажіть тканини')->assertOk();

        Http::assertSent(function ($request) {
            $html = (string) data_get($request, 'rich_message.html', '');

            return str_contains($request->url(), '/sendRichMessage')
                && str_contains($html, 'Ось кілька варіантів:')
                && ! str_contains($html, '350 UAH');
        });

        foreach ($names as $name) {
            Http::assertSent(function ($request) use ($name) {
                $html = (string) data_get($request, 'rich_message.html', '');

                return str_contains($request->url(), '/sendRichMessage')
                    && str_contains($html, $name)
                    && str_contains($html, '<table bordered striped>');
            });
        }
    }

    public function test_product_cards_are_sent_even_if_the_model_skips_search(): void
    {
        Http::fake(function ($request) {
            if (str_contains($request->url(), 'api.openai.com/v1/chat/completions')) {
                return Http::response([
                    'choices' => [[
                        'message' => [
                            'role' => 'assistant',
                            'content' => "Так, у нас є замша! Ось варіанти:\n1. Замша сіра - 250 UAH.",
                        ],
                    ]],
                ]);
            }

            return Http::response(['ok' => true, 'result' => []], 200);
        });

        $store = $this->readyStore();
        $product = Product::factory()->create([
            'store_id' => $store->id,
            'name' => 'Замша сіра',
            'description' => 'Тканина',
        ]);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'price' => 250,
            'quantity' => 4,
            'sold' => 0,
        ]);

        $this->postWebhook($store, 'замша?')->assertOk();

        Http::assertSent(function ($request) {
            $html = (string) data_get($request, 'rich_message.html', '');

            return str_contains($request->url(), '/sendRichMessage')
                && str_contains($html, 'Ось варіанти:')
                && ! str_contains($html, '250 UAH');
        });

        Http::assertSent(function ($request) use ($product) {
            $html = (string) data_get($request, 'rich_message.html', '');

            return str_contains($request->url(), '/sendRichMessage')
                && str_contains($html, 'Замша сіра')
                && str_contains($html, '<table bordered striped>')
                && str_contains((string) data_get($request['reply_markup'] ?? [], 'inline_keyboard.0.0.url'), 'startapp=product_'.$product->id);
        });
    }

    public function test_disabled_ai_keeps_the_plain_welcome(): void
    {
        Http::fake([
            'https://api.telegram.org/*' => Http::response(['ok' => true, 'result' => []], 200),
        ]);

        $store = Store::factory()->create([
            'telegram_bot_name' => 'BudynokTkanynBot',
            'telegram_bot_token' => '123:STORE-TOKEN',
        ]);

        $this->postWebhook($store, 'Привіт')->assertOk();

        Http::assertSent(function ($request) {
            return str_contains($request->url(), '/sendRichMessage')
                && str_contains((string) data_get($request, 'rich_message.html', ''), 'Ласкаво просимо до Будинку Тканин');
        });
    }

    private function readyStore(): Store
    {
        $store = Store::factory()->create([
            'name' => 'Будинок Тканин',
            'telegram_bot_name' => 'BudynokTkanynBot',
            'telegram_bot_token' => '123:STORE-TOKEN',
        ]);

        $store->merchant->aiSettings->forceFill([
            'enabled' => true,
            'provider' => 'openai',
            'model' => 'gpt-6-luna',
            'voice_model' => 'gpt-6-luna',
            'api_key' => 'sk-test',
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
