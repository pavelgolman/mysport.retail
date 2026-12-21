<?php

namespace Tests\Feature\Shop;

use App\Models\Merchant;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WishlistCompareTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_toggle_wishlist_and_compare(): void
    {
        [, $store] = $this->shopStore('shop.lists.test');
        $product = Product::factory()->create(['store_id' => $store->id, 'name' => 'Шовк']);
        $headers = $this->shopHeaders('shop.lists.test');

        $wishlist = $this->withHeaders($headers)->postJson('/api/shop/wishlist', [
            'product_id' => $product->id,
        ]);
        $wishlist->assertCreated()->assertJsonPath('count', 1);

        $this->withHeaders($headers)
            ->getJson('/api/shop/wishlist')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Шовк');

        $this->withHeaders($headers)
            ->postJson('/api/shop/compare', ['product_id' => $product->id])
            ->assertCreated()
            ->assertJsonPath('count', 1);

        $this->withHeaders($headers)
            ->deleteJson('/api/shop/wishlist/'.$product->id)
            ->assertOk()
            ->assertJsonPath('count', 0);
    }

    public function test_compare_returns_422_when_limit_is_exceeded(): void
    {
        [, $store] = $this->shopStore('shop.compare.limit.test');
        $headers = $this->shopHeaders('shop.compare.limit.test');

        foreach (range(1, 4) as $index) {
            $product = Product::factory()->create(['store_id' => $store->id, 'name' => 'Товар '.$index]);
            $this->withHeaders($headers)
                ->postJson('/api/shop/compare', ['product_id' => $product->id])
                ->assertCreated();
        }

        $extra = Product::factory()->create(['store_id' => $store->id, 'name' => 'Зайвий']);

        $this->withHeaders($headers)
            ->postJson('/api/shop/compare', ['product_id' => $extra->id])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['product_id']);
    }

    public function test_cannot_wishlist_product_from_another_store(): void
    {
        $this->shopStore('shop.lists.foreign.test');
        $foreign = Product::factory()->create();

        $this->withHeaders($this->shopHeaders('shop.lists.foreign.test'))
            ->postJson('/api/shop/wishlist', ['product_id' => $foreign->id])
            ->assertNotFound();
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
