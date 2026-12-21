<?php

namespace Tests\Feature\Merchant;

use App\Models\Merchant;
use App\Models\MerchantUser;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductStockCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_merchant_can_crud_product_stocks(): void
    {
        [$token, $store] = $this->merchantStore();
        $product = Product::factory()->create(['store_id' => $store->id]);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id, 'name' => 'Main']);

        $create = $this->withToken($token)->postJson("/api/merchant/stores/{$store->id}/products/{$product->id}/stocks", [
            'warehouse_id' => $warehouse->id,
            'color' => 'Black',
            'size' => '42',
            'price' => 199.9,
            'quantity' => 10,
            'sold' => 3,
        ]);

        $create->assertCreated()
            ->assertJsonPath('warehouse_id', $warehouse->id)
            ->assertJsonPath('warehouse.name', 'Main')
            ->assertJsonPath('color', 'Black')
            ->assertJsonPath('size', '42')
            ->assertJsonPath('price', '199.90')
            ->assertJsonPath('quantity', 10)
            ->assertJsonPath('sold', 3)
            ->assertJsonPath('left', 7);

        $id = $create->json('id');

        $this->withToken($token)
            ->putJson("/api/merchant/stores/{$store->id}/products/{$product->id}/stocks/{$id}", [
                'warehouse_id' => $warehouse->id,
                'color' => '',
                'size' => '',
                'price' => 150,
                'quantity' => 8,
                'sold' => 2,
            ])
            ->assertOk()
            ->assertJsonPath('color', null)
            ->assertJsonPath('size', null)
            ->assertJsonPath('price', '150.00')
            ->assertJsonPath('left', 6);

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$store->id}/products/{$product->id}/stocks")
            ->assertOk()
            ->assertJsonPath('data.0.id', $id)
            ->assertJsonPath('data.0.left', 6);

        $this->withToken($token)
            ->deleteJson("/api/merchant/stores/{$store->id}/products/{$product->id}/stocks/{$id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('product_stocks', ['id' => $id]);
    }

    public function test_stock_warehouse_must_belong_to_the_same_store(): void
    {
        [$token, $store] = $this->merchantStore();
        $product = Product::factory()->create(['store_id' => $store->id]);
        $foreign = Warehouse::factory()->create();

        $this->withToken($token)
            ->postJson("/api/merchant/stores/{$store->id}/products/{$product->id}/stocks", [
                'warehouse_id' => $foreign->id,
                'price' => 10,
                'quantity' => 1,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['warehouse_id']);
    }

    public function test_duplicate_variant_on_the_same_warehouse_is_rejected(): void
    {
        [$token, $store] = $this->merchantStore();
        $product = Product::factory()->create(['store_id' => $store->id]);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);

        ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'color' => null,
            'size' => null,
        ]);

        $this->withToken($token)
            ->postJson("/api/merchant/stores/{$store->id}/products/{$product->id}/stocks", [
                'warehouse_id' => $warehouse->id,
                'color' => null,
                'size' => null,
                'price' => 20,
                'quantity' => 4,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['warehouse_id']);
    }

    public function test_sold_cannot_exceed_quantity(): void
    {
        [$token, $store] = $this->merchantStore();
        $product = Product::factory()->create(['store_id' => $store->id]);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);

        $this->withToken($token)
            ->postJson("/api/merchant/stores/{$store->id}/products/{$product->id}/stocks", [
                'warehouse_id' => $warehouse->id,
                'price' => 20,
                'quantity' => 2,
                'sold' => 3,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['sold']);
    }

    public function test_merchant_cannot_manage_stock_of_another_product(): void
    {
        [$token, $store] = $this->merchantStore();
        $product = Product::factory()->create(['store_id' => $store->id]);
        $other = Product::factory()->create(['store_id' => $store->id]);
        $stock = ProductStock::factory()->create([
            'product_id' => $other->id,
            'warehouse_id' => Warehouse::factory()->create(['store_id' => $store->id])->id,
        ]);

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$store->id}/products/{$product->id}/stocks/{$stock->id}")
            ->assertNotFound();
    }

    /**
     * @return array{0: string, 1: Store}
     */
    private function merchantStore(): array
    {
        $merchant = Merchant::factory()->create();
        $user = MerchantUser::factory()->create(['merchant_id' => $merchant->id]);
        $store = Store::factory()->create(['merchant_id' => $merchant->id]);

        $token = $this->postJson('/api/merchant/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('access_token');

        return [$token, $store];
    }
}
