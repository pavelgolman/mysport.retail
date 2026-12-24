<?php

namespace Tests\Feature\Shop;

use App\Models\Customer;
use App\Models\Merchant;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TelegramAuthTest extends TestCase
{
    use RefreshDatabase;

    private const BOT_TOKEN = '123456:TEST-TELEGRAM-BOT-TOKEN';

    public function test_valid_init_data_creates_customer_and_returns_jwt(): void
    {
        [$merchant] = $this->shopStore('shop.telegram.test', 'shoptelegrambot');
        $initData = $this->signedInitData([
            'id' => 424242,
            'first_name' => 'Олена',
            'last_name' => 'Коваль',
            'username' => 'olena_k',
        ]);

        $this->withHeaders(['X-Telegram-Bot' => 'shoptelegrambot'])
            ->postJson('/api/shop/auth/telegram', ['init_data' => $initData])
            ->assertOk()
            ->assertJsonPath('token_type', 'bearer')
            ->assertJsonPath('customer.telegram_id', 424242)
            ->assertJsonPath('customer.name', 'Олена Коваль')
            ->assertJsonPath('customer.telegram_username', 'olena_k')
            ->assertJsonPath('customer.is_guest', false);

        $this->assertDatabaseHas('customers', [
            'merchant_id' => $merchant->id,
            'telegram_id' => 424242,
            'email' => null,
        ]);
    }

    public function test_same_telegram_id_reuses_customer_inside_merchant(): void
    {
        $this->shopStore('shop.telegram.reuse.test', 'reusetelegrambot');
        $initData = $this->signedInitData(['id' => 77, 'first_name' => 'Іван']);

        $first = $this->withHeaders(['X-Telegram-Bot' => 'reusetelegrambot'])
            ->postJson('/api/shop/auth/telegram', ['init_data' => $initData])
            ->assertOk();

        $second = $this->withHeaders(['X-Telegram-Bot' => 'reusetelegrambot'])
            ->postJson('/api/shop/auth/telegram', ['init_data' => $initData])
            ->assertOk();

        $this->assertSame($first->json('customer.id'), $second->json('customer.id'));
        $this->assertSame(1, Customer::query()->where('telegram_id', 77)->count());
    }

    public function test_invalid_hash_is_rejected(): void
    {
        $this->shopStore('shop.telegram.hash.test', 'hashtelegrambot');
        $initData = $this->signedInitData(['id' => 1, 'first_name' => 'Test']).'tampered';

        $this->withHeaders(['X-Telegram-Bot' => 'hashtelegrambot'])
            ->postJson('/api/shop/auth/telegram', ['init_data' => $initData])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['init_data']);
    }

    public function test_unsigned_telegram_id_is_rejected_when_store_dev_auth_is_off(): void
    {
        $this->shopStore('shop.telegram.dev.test', 'devtelegrambot');

        $this->withHeaders(['X-Telegram-Bot' => 'devtelegrambot'])
            ->postJson('/api/shop/auth/telegram', [
                'telegram_id' => 99,
                'name' => 'Dev',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['init_data']);
    }

    public function test_telegram_customer_can_checkout_without_email(): void
    {
        [, $store] = $this->shopStore('shop.telegram.checkout.test', 'checkouttelegrambot');
        $product = Product::factory()->create(['store_id' => $store->id, 'name' => 'Кросівки']);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        $stock = ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'price' => 150,
            'quantity' => 4,
            'sold' => 0,
        ]);

        $login = $this->withHeaders(['X-Telegram-Bot' => 'checkouttelegrambot'])
            ->postJson('/api/shop/auth/telegram', [
                'init_data' => $this->signedInitData(['id' => 501, 'first_name' => 'Марко']),
            ])
            ->assertOk();

        $headers = [
            'X-Telegram-Bot' => 'checkouttelegrambot',
            'Authorization' => 'Bearer '.$login->json('access_token'),
        ];

        $this->withHeaders($headers)->postJson('/api/shop/cart/items', [
            'product_id' => $product->id,
            'product_stock_id' => $stock->id,
            'quantity' => 1,
        ])->assertSuccessful();

        $this->withHeaders($headers)
            ->postJson('/api/shop/checkout', [
                'name' => 'Марко',
                'phone' => '+380501112233',
            ])
            ->assertCreated()
            ->assertJsonPath('total', '150.00');

        $this->assertDatabaseHas('orders', [
            'store_id' => $store->id,
            'name' => 'Марко',
            'email' => null,
            'phone' => '+380501112233',
        ]);
    }

    public function test_shop_resolves_from_mini_app_referer_bot_name(): void
    {
        [, $store] = $this->shopStore('shop.miniapp.test', 'miniappretailbot');

        $this->withHeaders(['Referer' => 'https://app.retail.mysport.global/miniappretailbot/shop'])
            ->getJson('/api/shop')
            ->assertOk()
            ->assertJsonPath('store.id', $store->id);
    }

    public function test_shop_resolves_mixed_case_bot_name(): void
    {
        [, $store] = $this->shopStore('shop.mixedbot.test', 'BudynokTkanynBot');

        $this->withHeaders(['X-Telegram-Bot' => 'budynoktkanynbot'])
            ->getJson('/api/shop')
            ->assertOk()
            ->assertJsonPath('store.id', $store->id);
    }

    public function test_unknown_mini_app_bot_does_not_fall_back_to_store_domain(): void
    {
        $this->shopStore('127.0.0.1', 'knownretailbot');

        $this->withHeaders([
            'X-Telegram-Bot' => 'missingretailbot',
            'Referer' => 'http://127.0.0.1:5188/missingretailbot',
        ])
            ->getJson('/api/shop')
            ->assertNotFound();
    }

    public function test_init_data_is_validated_with_store_bot_token(): void
    {
        $this->shopStore('shop.telegram.token.test', 'tokentelegrambot', '999:OTHER-STORE-TOKEN');
        $initData = $this->signedInitData(['id' => 8, 'first_name' => 'Test']);

        $this->withHeaders(['X-Telegram-Bot' => 'tokentelegrambot'])
            ->postJson('/api/shop/auth/telegram', ['init_data' => $initData])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['init_data']);
    }

    /**
     * @return array{0: Merchant, 1: Store}
     */
    private function shopStore(string $host, string $bot, string $token = self::BOT_TOKEN): array
    {
        $merchant = Merchant::factory()->create();
        $store = Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => $host,
            'telegram_bot_name' => $bot,
            'telegram_bot_token' => $token,
        ]);

        return [$merchant, $store];
    }

    /**
     * @param  array{id: int, first_name?: string, last_name?: string, username?: string}  $user
     */
    private function signedInitData(array $user, string $token = self::BOT_TOKEN): string
    {
        $pairs = [
            'auth_date' => (string) time(),
            'query_id' => 'AAE-test',
            'user' => json_encode($user, JSON_UNESCAPED_UNICODE),
        ];

        ksort($pairs);
        $payload = [];
        foreach ($pairs as $key => $value) {
            $payload[] = $key.'='.$value;
        }

        $secret = hash_hmac('sha256', $token, 'WebAppData', true);
        $pairs['hash'] = hash_hmac('sha256', implode("\n", $payload), $secret);

        return http_build_query($pairs);
    }
}
