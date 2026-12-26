<?php

namespace Tests\Feature\Merchant;

use App\Models\Merchant;
use App\Models\MerchantUser;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomeBlocksTest extends TestCase
{
    use RefreshDatabase;

    public function test_merchant_can_read_empty_home_blocks_for_store_theme(): void
    {
        [$token, $store] = $this->merchantStore('premium');

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$store->id}/home")
            ->assertOk()
            ->assertJsonPath('theme', 'premium')
            ->assertJsonPath('blocks.0.key', 'hero')
            ->assertJsonPath('blocks.0.limit', 3)
            ->assertJsonPath('blocks.0.product_ids', [])
            ->assertJsonPath('blocks.1.key', 'new_in')
            ->assertJsonPath('blocks.2.key', 'for_you')
            ->assertJsonPath('blocks.3.key', 'app_new')
            ->assertJsonPath('blocks.4.key', 'app_popular');
    }

    public function test_merchant_can_save_ordered_home_block_products(): void
    {
        [$token, $store] = $this->merchantStore('premium');
        $first = Product::factory()->create(['store_id' => $store->id, 'name' => 'First']);
        $second = Product::factory()->create(['store_id' => $store->id, 'name' => 'Second']);

        $this->withToken($token)
            ->putJson("/api/merchant/stores/{$store->id}/home", [
                'blocks' => [
                    'hero' => [$second->id, $first->id],
                    'new_in' => [],
                    'for_you' => [$first->id],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('blocks.0.product_ids', [$second->id, $first->id])
            ->assertJsonPath('blocks.0.products.0.name', 'Second')
            ->assertJsonPath('blocks.0.products.1.name', 'First')
            ->assertJsonPath('blocks.1.product_ids', [])
            ->assertJsonPath('blocks.2.product_ids', [$first->id]);

        $this->assertSame(
            [
                'hero' => [$second->id, $first->id],
                'new_in' => [],
                'for_you' => [$first->id],
                'app_new' => [],
                'app_popular' => [],
            ],
            $store->refresh()->home_blocks,
        );
    }

    public function test_merchant_cannot_save_foreign_or_unknown_home_block_products(): void
    {
        [$token, $store] = $this->merchantStore('premium');
        $foreign = Product::factory()->create();

        $this->withToken($token)
            ->putJson("/api/merchant/stores/{$store->id}/home", [
                'blocks' => [
                    'hero' => [$foreign->id],
                ],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['blocks.hero.0']);

        $this->withToken($token)
            ->putJson("/api/merchant/stores/{$store->id}/home", [
                'blocks' => [
                    'popular' => [],
                ],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['blocks']);
    }

    public function test_merchant_cannot_manage_another_store_home_blocks(): void
    {
        [$token] = $this->merchantStore();
        $foreign = Store::factory()->create();

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$foreign->id}/home")
            ->assertNotFound();

        $this->withToken($token)
            ->putJson("/api/merchant/stores/{$foreign->id}/home", [
                'blocks' => ['popular' => []],
            ])
            ->assertNotFound();
    }

    /**
     * @return array{0: string, 1: Store}
     */
    private function merchantStore(string $theme = 'nest'): array
    {
        $merchant = Merchant::factory()->create();
        $user = MerchantUser::factory()->create(['merchant_id' => $merchant->id]);
        $store = Store::factory()->create([
            'merchant_id' => $merchant->id,
            'theme' => $theme,
        ]);

        $token = $this->postJson('/api/merchant/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('access_token');

        return [$token, $store];
    }
}
