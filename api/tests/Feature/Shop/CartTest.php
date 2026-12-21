<?php

namespace Tests\Feature\Shop;

use App\Models\Merchant;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_add_update_and_remove_cart_items(): void
    {
        [, $store] = $this->shopStore('shop.cart.test');
        $product = Product::factory()->create(['store_id' => $store->id, 'name' => 'Бавовна']);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        $stock = ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'price' => 80,
            'quantity' => 10,
            'sold' => 0,
        ]);

        $headers = $this->shopHeaders('shop.cart.test');

        $created = $this->withHeaders($headers)->postJson('/api/shop/cart/items', [
            'product_id' => $product->id,
            'product_stock_id' => $stock->id,
            'quantity' => 2,
        ]);

        $created->assertCreated()
            ->assertJsonPath('count', 2)
            ->assertJsonPath('currency', 'UAH')
            ->assertJsonPath('items.0.product.name', 'Бавовна');

        $itemId = $created->json('items.0.id');

        $this->withHeaders($headers)
            ->patchJson('/api/shop/cart/items/'.$itemId, ['quantity' => 3])
            ->assertOk()
            ->assertJsonPath('count', 3)
            ->assertJsonPath('subtotal', '240.00');

        $this->withHeaders($headers)
            ->deleteJson('/api/shop/cart/items/'.$itemId)
            ->assertOk()
            ->assertJsonPath('count', 0);
    }

    public function test_cannot_add_product_from_another_store(): void
    {
        $this->shopStore('shop.cart.foreign.test');
        $foreign = Product::factory()->create();

        $this->withHeaders($this->shopHeaders('shop.cart.foreign.test'))
            ->postJson('/api/shop/cart/items', [
                'product_id' => $foreign->id,
                'quantity' => 1,
            ])
            ->assertNotFound();
    }

    public function test_returns_422_when_quantity_exceeds_stock(): void
    {
        [, $store] = $this->shopStore('shop.cart.stock.test');
        $product = Product::factory()->create(['store_id' => $store->id]);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        $stock = ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'price' => 50,
            'quantity' => 2,
            'sold' => 0,
        ]);

        $this->withHeaders($this->shopHeaders('shop.cart.stock.test'))
            ->postJson('/api/shop/cart/items', [
                'product_id' => $product->id,
                'product_stock_id' => $stock->id,
                'quantity' => 5,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['quantity']);
    }

    public function test_cart_requires_customer_jwt(): void
    {
        $this->shopStore('shop.cart.jwt.test');

        $this->withHeaders(['Referer' => 'https://shop.cart.jwt.test/'])
            ->getJson('/api/shop/cart')
            ->assertUnauthorized();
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
