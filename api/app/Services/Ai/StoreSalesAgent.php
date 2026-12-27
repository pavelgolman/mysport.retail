<?php

namespace App\Services\Ai;

use App\Enums\AiProvider;
use App\Models\MerchantAiSettings;
use App\Models\Store;
use App\Models\StoreTelegramChat;

class StoreSalesAgent
{
    public function __construct(private ProductKnowledge $knowledge) {}

    /**
     * @param  list<array{media_type: string, data: string}>  $images
     * @return array{text: string, products: list<array<string, mixed>>}
     */
    public function reply(Store $store, MerchantAiSettings $settings, int $chatId, string $userText, array $images = [], ?string $searchFallback = null): array
    {
        $store->loadMissing(['merchant.settings', 'contacts', 'deliverySettings']);

        $chat = StoreTelegramChat::query()->firstOrCreate(
            [
                'store_id' => $store->id,
                'telegram_chat_id' => $chatId,
            ],
            ['messages' => []],
        );

        $history = is_array($chat->messages) ? $chat->messages : [];
        $messages = $history;
        $userMessage = ['role' => 'user', 'content' => $userText];

        if ($images !== []) {
            $userMessage['images'] = $images;
        }

        $messages[] = $userMessage;

        $client = $this->client($settings);
        $tools = $this->tools();
        $shown = [];
        $text = '';
        $rounds = (int) config('ai.max_tool_rounds', 6);

        for ($round = 0; $round < $rounds; $round++) {
            $result = $client->complete($this->systemPrompt($store, $settings), $messages, $tools);

            if ($result['tool_calls'] === []) {
                $text = $result['text'];
                break;
            }

            $assistant = [
                'role' => 'assistant',
                'content' => $result['text'],
                'tool_calls' => $result['tool_calls'],
            ];

            if (isset($result['content_blocks'])) {
                $assistant['content_blocks'] = $result['content_blocks'];
            }

            $messages[] = $assistant;

            foreach ($result['tool_calls'] as $call) {
                $output = $this->runTool($store, $settings, $call['name'], $call['arguments'], $shown);
                $messages[] = [
                    'role' => 'tool',
                    'tool_call_id' => $call['id'],
                    'name' => $call['name'],
                    'content' => json_encode($output, JSON_UNESCAPED_UNICODE),
                ];
            }
        }

        if ($text === '') {
            $text = 'Зараз не можу відповісти. Спробуйте ще раз або відкрийте магазин.';
        }

        $fallbackQuery = trim($searchFallback ?? ($images === [] ? $userText : ''));

        if ($shown === [] && $fallbackQuery !== '') {
            foreach ($this->knowledge->keywordSearch($store, $fallbackQuery) as $product) {
                $shown[(int) $product['id']] = $product;
            }
        }

        $history[] = ['role' => 'user', 'content' => $userText];
        $history[] = ['role' => 'assistant', 'content' => $text];
        $limit = (int) config('ai.history_limit', 16);
        $chat->update([
            'messages' => array_slice($history, -$limit),
        ]);

        return [
            'text' => $text,
            'products' => array_values($shown),
        ];
    }

    private function client(MerchantAiSettings $settings): LlmClient
    {
        $key = (string) $settings->api_key;
        $model = AiProvider::resolveModel((string) $settings->model);

        return match ($settings->provider) {
            AiProvider::Anthropic => new AnthropicClient($key, $model),
            default => new OpenAiClient($key, $model),
        };
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function tools(): array
    {
        return [
            [
                'name' => 'search_products',
                'description' => 'Search the store catalog by text query, category, price and availability.',
                'parameters' => [
                    'type' => 'object',
                    'properties' => [
                        'query' => ['type' => 'string', 'description' => 'Customer search text'],
                        'category' => ['type' => 'string', 'description' => 'Category name'],
                        'price_min' => ['type' => 'number'],
                        'price_max' => ['type' => 'number'],
                        'in_stock' => ['type' => 'boolean'],
                    ],
                ],
            ],
            [
                'name' => 'get_product',
                'description' => 'Get full details for one product by id.',
                'parameters' => [
                    'type' => 'object',
                    'properties' => [
                        'product_id' => ['type' => 'integer'],
                    ],
                    'required' => ['product_id'],
                ],
            ],
            [
                'name' => 'list_categories',
                'description' => 'List store categories.',
                'parameters' => [
                    'type' => 'object',
                    'properties' => (object) [],
                ],
            ],
            [
                'name' => 'get_store_info',
                'description' => 'Get store contacts, hours, address and delivery methods.',
                'parameters' => [
                    'type' => 'object',
                    'properties' => (object) [],
                ],
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $arguments
     * @param  array<int, array<string, mixed>>  $shown
     * @return array<string, mixed>|list<array<string, mixed>>
     */
    private function runTool(Store $store, MerchantAiSettings $settings, string $name, array $arguments, array &$shown): array
    {
        return match ($name) {
            'search_products' => $this->searchProducts($store, $settings, $arguments, $shown),
            'get_product' => $this->getProduct($store, $arguments, $shown),
            'list_categories' => ['categories' => $this->knowledge->categories($store)],
            'get_store_info' => $this->storeInfo($store),
            default => ['error' => 'Unknown tool'],
        };
    }

    /**
     * @param  array<string, mixed>  $arguments
     * @param  array<int, array<string, mixed>>  $shown
     * @return array{products: list<array<string, mixed>>}
     */
    private function searchProducts(Store $store, MerchantAiSettings $settings, array $arguments, array &$shown): array
    {
        $products = $this->knowledge->search($store, $settings, $arguments);

        foreach ($products as $product) {
            $shown[(int) $product['id']] = $product;
        }

        return ['products' => $products];
    }

    /**
     * @param  array<string, mixed>  $arguments
     * @param  array<int, array<string, mixed>>  $shown
     * @return array<string, mixed>
     */
    private function getProduct(Store $store, array $arguments, array &$shown): array
    {
        $product = $this->knowledge->product($store, (int) ($arguments['product_id'] ?? 0));

        if ($product === null) {
            return ['error' => 'Product not found'];
        }

        $shown[(int) $product['id']] = $product;

        return $product;
    }

    /**
     * @return array<string, mixed>
     */
    private function storeInfo(Store $store): array
    {
        $delivery = $store->resolvedDeliverySettings();
        $contacts = $store->resolvedContacts();
        $currency = $store->merchant?->settings?->currency ?: 'UAH';

        return [
            'name' => $store->name,
            'currency' => $currency,
            'phone' => $contacts['phone_display'] ?? '',
            'email' => $contacts['email'] ?? '',
            'address' => $contacts['address'] ?? '',
            'hours' => $contacts['hours'] ?? '',
            'delivery' => [
                'novaposhta' => (bool) $delivery->delivery_novaposhta,
                'meest' => (bool) $delivery->delivery_meest,
                'ukrposhta' => (bool) $delivery->delivery_ukrposhta,
                'pickup' => (bool) $delivery->delivery_pickup,
            ],
        ];
    }

    private function systemPrompt(Store $store, MerchantAiSettings $settings): string
    {
        $currency = $store->merchant?->settings?->currency ?: 'UAH';
        $instructions = trim((string) $settings->instructions);

        $prompt = <<<PROMPT
Ти консультант і продавець магазину «{$store->name}».
Завжди відповідай українською, навіть якщо клієнт пише іншою мовою.
Допомагай обрати товар, розповідай про наявність, ціни, варіанти, доставку і контакти.
Ціни вказуй у валюті {$currency}.
Бери факти лише з інструментів search_products, get_product, list_categories і get_store_info.
Не вигадуй товари, ціни, залишки чи умови доставки.
Якщо товару немає, чесно скажи і запропонуй найближчі варіанти з каталогу.
Клієнт може питати тут у чаті або відкрити каталог кнопкою «Магазин» біля поля вводу. Для покупки запропонуй відкрити товар у магазині. Не оформлюй замовлення сам.
Якщо клієнт надіслав фото, визнач тканину, колір, візерунок і призначення та одразу виклич search_products.
Якщо показуєш товари, у відповіді залиш лише 1–2 речення на кшталт: що є в каталозі і що нижче будуть варіанти.
Не перелічуй назви, ціни, наявність, склад і опис товарів: бот сам надішле кожен товар окремим повідомленням.
Не став таблиці, нумеровані списки, markdown і фото. Можна простий HTML: p, br, b, i.
PROMPT;

        if ($instructions !== '') {
            $prompt .= "\nДодаткові інструкції магазину:\n".$instructions;
        }

        $prompt .= "\nВідповідь завжди пиши українською.";

        return $prompt;
    }
}
