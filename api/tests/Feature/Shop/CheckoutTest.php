<?php

namespace Tests\Feature\Shop;

use App\Models\Merchant;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_checkout_creates_order_and_decrements_stock(): void
    {
        [, $store] = $this->shopStore('shop.checkout.test');
        $product = Product::factory()->create(['store_id' => $store->id, 'name' => 'Сатин']);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        $stock = ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'price' => 99.9,
            'quantity' => 5,
            'sold' => 0,
        ]);

        $headers = $this->shopHeaders('shop.checkout.test');
        $this->withHeaders($headers)->postJson('/api/shop/cart/items', [
            'product_id' => $product->id,
            'product_stock_id' => $stock->id,
            'quantity' => 2,
        ]);

        $this->withHeaders($headers)
            ->postJson('/api/shop/checkout', [
                'name' => 'Іван',
                'email' => 'ivan@example.com',
                'phone' => '+380501112233',
            ])
            ->assertCreated()
            ->assertJsonPath('currency', 'UAH')
            ->assertJsonPath('total', '199.80');

        $this->assertDatabaseHas('orders', [
            'store_id' => $store->id,
            'email' => 'ivan@example.com',
            'currency' => 'UAH',
        ]);
        $this->assertDatabaseHas('customers', [
            'email' => 'ivan@example.com',
        ]);

        $stock->refresh();
        $this->assertSame(2, $stock->sold);
        $this->assertSame(3, $stock->left);

        $this->withHeaders($headers)
            ->getJson('/api/shop/cart')
            ->assertOk()
            ->assertJsonPath('count', 0);
    }

    public function test_checkout_returns_422_when_cart_is_empty(): void
    {
        $this->shopStore('shop.checkout.empty.test');

        $this->withHeaders($this->shopHeaders('shop.checkout.empty.test'))
            ->postJson('/api/shop/checkout', [
                'name' => 'Іван',
                'email' => 'ivan@example.com',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['cart']);
    }

    /**
     * @return array{0: Merchant, 1: Store}
     */
    private function shopStore(string $host): array
    {
        $merchant = Merchant::factory()->create();
        $merchant->settings()->update(['host_shop' => $host]);
        $store = Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => $host,
        ]);

        return [$merchant, $store];
    }

    /**
     * @return array<string, string>
     */
    private function shopHeaders(string $host): array
    {
        $session = $this->withHeaders(['Referer' => 'https://'.$host.'/'])
            ->postJson('/api/shop/session');

        $session->assertOk()->assertJsonStructure(['access_token']);

        return [
            'Referer' => 'https://'.$host.'/',
            'Authorization' => 'Bearer '.$session->json('access_token'),
        ];
    }
}
