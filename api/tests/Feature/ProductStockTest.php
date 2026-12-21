<?php

namespace Tests\Feature;

use App\Models\MerchantUser;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductStockTest extends TestCase
{
    use RefreshDatabase;

    public function test_product_stock_belongs_to_product_and_warehouse(): void
    {
        $store = Store::factory()->create();
        $product = Product::factory()->create(['store_id' => $store->id]);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);

        $stock = ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'color' => 'Black',
            'size' => '42',
            'price' => 199.90,
            'quantity' => 10,
            'sold' => 3,
        ]);

        $this->assertTrue($stock->product->is($product));
        $this->assertTrue($stock->warehouse->is($warehouse));
        $this->assertSame('Black', $stock->color);
        $this->assertSame('42', $stock->size);
        $this->assertSame('199.90', $stock->price);
        $this->assertSame(10, $stock->quantity);
        $this->assertSame(3, $stock->sold);
        $this->assertSame(7, $stock->left);
        $this->assertTrue($product->stocks->contains($stock));
        $this->assertTrue($warehouse->stocks->contains($stock));
    }

    public function test_color_and_size_are_nullable_and_left_is_synced(): void
    {
        $stock = ProductStock::factory()->create([
            'color' => null,
            'size' => null,
            'quantity' => 5,
            'sold' => 1,
            'left' => 0,
        ]);

        $this->assertNull($stock->color);
        $this->assertNull($stock->size);
        $this->assertSame(4, $stock->fresh()->left);

        $stock->update([
            'quantity' => 8,
            'sold' => 2,
        ]);

        $this->assertSame(6, $stock->fresh()->left);
    }

    public function test_product_with_stock_cannot_be_deleted(): void
    {
        $store = Store::factory()->create();
        $product = Product::factory()->create(['store_id' => $store->id]);
        ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => Warehouse::factory()->create(['store_id' => $store->id])->id,
        ]);

        $merchant = $store->merchant;
        $user = MerchantUser::factory()->create(['merchant_id' => $merchant->id]);
        $token = $this->postJson('/api/merchant/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('access_token');

        $this->withToken($token)
            ->deleteJson("/api/merchant/stores/{$store->id}/products/{$product->id}")
            ->assertUnprocessable();

        $this->assertDatabaseHas('products', ['id' => $product->id]);
    }
}
