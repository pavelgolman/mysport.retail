<?php

namespace Tests\Feature\Shop;

use App\Models\Merchant;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomeBlocksTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_falls_back_to_current_automatic_blocks_when_nothing_is_selected(): void
    {
        $store = $this->shopStore('shop.home.fallback.test', 'premium');
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);

        $cheap = Product::factory()->create(['store_id' => $store->id, 'name' => 'Cheap']);
        $mid = Product::factory()->create(['store_id' => $store->id, 'name' => 'Mid']);
        $expensive = Product::factory()->create(['store_id' => $store->id, 'name' => 'Expensive']);
        Product::factory()->inactive()->create(['store_id' => $store->id, 'name' => 'Hidden']);

        $this->stock($cheap, $warehouse, 10);
        $this->stock($mid, $warehouse, 20);
        $this->stock($expensive, $warehouse, 90);

        $this->withHeaders(['Referer' => 'https://shop.home.fallback.test/'])
            ->getJson('/api/shop/home')
            ->assertOk()
            ->assertJsonPath('theme', 'premium')
            ->assertJsonPath('blocks.new_in.0.id', $expensive->id)
            ->assertJsonPath('blocks.new_in.1.id', $mid->id)
            ->assertJsonPath('blocks.new_in.2.id', $cheap->id)
            ->assertJsonPath('blocks.hero.0.id', $expensive->id)
            ->assertJsonPath('blocks.hero.1.id', $mid->id)
            ->assertJsonPath('blocks.hero.2.id', $cheap->id)
            ->assertJsonPath('blocks.for_you.0.id', $expensive->id)
            ->assertJsonPath('blocks.for_you.1.id', $mid->id)
            ->assertJsonPath('blocks.for_you.2.id', $cheap->id)
            ->assertJsonPath('blocks.app_new.0.id', $expensive->id)
            ->assertJsonCount(3, 'blocks.app_popular');
    }

    public function test_home_uses_curated_products_and_keeps_fallback_for_empty_blocks(): void
    {
        $store = $this->shopStore('shop.home.curated.test', 'premium');
        $newest = Product::factory()->create(['store_id' => $store->id, 'name' => 'Newest']);
        $older = Product::factory()->create(['store_id' => $store->id, 'name' => 'Older']);
        $hidden = Product::factory()->inactive()->create(['store_id' => $store->id, 'name' => 'Hidden']);

        $store->update([
            'home_blocks' => [
                'hero' => [$older->id, $hidden->id],
                'new_in' => [],
                'for_you' => [$older->id],
            ],
        ]);

        $this->withHeaders(['Referer' => 'https://shop.home.curated.test/'])
            ->getJson('/api/shop/home')
            ->assertOk()
            ->assertJsonPath('blocks.hero.0.id', $older->id)
            ->assertJsonCount(1, 'blocks.hero')
            ->assertJsonPath('blocks.new_in.0.id', $older->id)
            ->assertJsonPath('blocks.new_in.1.id', $newest->id)
            ->assertJsonPath('blocks.for_you.0.id', $older->id)
            ->assertJsonCount(1, 'blocks.for_you');
    }

    public function test_inactive_only_selection_falls_back_to_automatic_products(): void
    {
        $store = $this->shopStore('shop.home.inactive.test', 'premium');
        $visible = Product::factory()->create(['store_id' => $store->id]);
        $hidden = Product::factory()->inactive()->create(['store_id' => $store->id]);

        $store->update([
            'home_blocks' => [
                'for_you' => [$hidden->id],
            ],
        ]);

        $this->withHeaders(['Referer' => 'https://shop.home.inactive.test/'])
            ->getJson('/api/shop/home')
            ->assertOk()
            ->assertJsonPath('blocks.for_you.0.id', $visible->id)
            ->assertJsonCount(1, 'blocks.for_you');
    }

    public function test_nest_deals_fall_back_to_first_popular_products(): void
    {
        $store = $this->shopStore('shop.home.nest.test', 'nest');
        $first = Product::factory()->create(['store_id' => $store->id]);
        $second = Product::factory()->create(['store_id' => $store->id]);
        $third = Product::factory()->create(['store_id' => $store->id]);

        $this->withHeaders(['Referer' => 'https://shop.home.nest.test/'])
            ->getJson('/api/shop/home')
            ->assertOk()
            ->assertJsonPath('blocks.popular.0.id', $third->id)
            ->assertJsonPath('blocks.deals.0.id', $third->id)
            ->assertJsonPath('blocks.deals.1.id', $second->id)
            ->assertJsonPath('blocks.deals.2.id', $first->id);

        $store->update([
            'home_blocks' => [
                'deals' => [$first->id],
            ],
        ]);

        $this->withHeaders(['Referer' => 'https://shop.home.nest.test/'])
            ->getJson('/api/shop/home')
            ->assertOk()
            ->assertJsonPath('blocks.popular.0.id', $third->id)
            ->assertJsonPath('blocks.deals.0.id', $first->id)
            ->assertJsonCount(1, 'blocks.deals');
    }

    private function shopStore(string $host, string $theme): Store
    {
        $merchant = Merchant::factory()->create();

        return Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => $host,
            'theme' => $theme,
        ]);
    }

    private function stock(Product $product, Warehouse $warehouse, float $price): void
    {
        ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'price' => $price,
            'quantity' => 5,
            'sold' => 1,
            'left' => 4,
        ]);
    }
}
