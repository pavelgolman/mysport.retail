<?php

namespace Tests\Feature\Admin;

use App\Models\Admin;
use App\Models\Category;
use App\Models\Merchant;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StoreCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_crud_stores(): void
    {
        $token = $this->adminToken();
        $merchant = Merchant::factory()->create();

        $create = $this->withToken($token)->postJson('/api/admin/stores', [
            'merchant_id' => $merchant->id,
            'domain' => 'Shop.Example.Test',
            'landing_domain' => 'Promo.Example.Test',
            'name' => 'Main Store',
            'contacts' => [
                'phone_display' => '050 111 22 33',
                'email' => 'shop@example.test',
            ],
        ]);

        $create->assertCreated()
            ->assertJsonPath('domain', 'shop.example.test')
            ->assertJsonPath('landing_domain', 'promo.example.test')
            ->assertJsonPath('merchant_id', $merchant->id)
            ->assertJsonPath('theme', 'nest')
            ->assertJsonPath('contacts.phone_display', '')
            ->assertJsonPath('delivery.delivery_pickup', false);

        $id = $create->json('id');

        $this->assertDatabaseHas('store_contacts', [
            'store_id' => $id,
        ]);
        $this->assertDatabaseHas('store_delivery_settings', [
            'store_id' => $id,
            'delivery_pickup' => false,
        ]);
        $this->assertNull(Store::query()->findOrFail($id)->contact?->phone_display);

        $this->withToken($token)
            ->getJson('/api/admin/stores?merchant_id='.$merchant->id)
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $id);

        $this->withToken($token)
            ->putJson("/api/admin/stores/{$id}", [
                'merchant_id' => $merchant->id,
                'domain' => 'shop.example.test',
                'landing_domain' => 'promo.example.test',
                'name' => 'Updated Store',
                'theme' => 'nest',
                'contacts' => [
                    'phone_display' => '050 000 00 00',
                    'address' => 'Updated street',
                ],
            ])
            ->assertOk()
            ->assertJsonPath('name', 'Updated Store')
            ->assertJsonPath('theme', 'nest')
            ->assertJsonPath('contacts.phone_display', '');

        $this->assertDatabaseHas('store_contacts', [
            'store_id' => $id,
        ]);
        $this->assertNull(Store::query()->findOrFail($id)->contact?->phone_display);

        $this->withToken($token)
            ->deleteJson("/api/admin/stores/{$id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('stores', ['id' => $id]);
        $this->assertDatabaseMissing('store_contacts', ['store_id' => $id]);
        $this->assertDatabaseMissing('store_delivery_settings', ['store_id' => $id]);
    }

    public function test_store_landing_domain_must_be_unique(): void
    {
        $token = $this->adminToken();
        $store = Store::factory()->create(['landing_domain' => 'promo.taken.test']);

        $this->withToken($token)->postJson('/api/admin/stores', [
            'merchant_id' => $store->merchant_id,
            'domain' => 'other.example.test',
            'landing_domain' => 'promo.taken.test',
            'name' => 'Duplicate landing',
        ])->assertUnprocessable();
    }

    public function test_store_theme_must_be_allowed(): void
    {
        $token = $this->adminToken();
        $merchant = Merchant::factory()->create();

        $this->withToken($token)->postJson('/api/admin/stores', [
            'merchant_id' => $merchant->id,
            'domain' => 'theme.example.test',
            'name' => 'Unknown theme',
            'theme' => 'unknown',
        ])->assertUnprocessable();

        $this->withToken($token)->postJson('/api/admin/stores', [
            'merchant_id' => $merchant->id,
            'domain' => 'evara.example.test',
            'name' => 'Evara theme',
            'theme' => 'evara',
        ])->assertCreated()
            ->assertJsonPath('theme', 'evara');

        $this->withToken($token)->postJson('/api/admin/stores', [
            'merchant_id' => $merchant->id,
            'domain' => 'hanne.example.test',
            'name' => 'Hanne theme',
            'theme' => 'hanne',
        ])->assertCreated()
            ->assertJsonPath('theme', 'hanne');

        $this->withToken($token)->postJson('/api/admin/stores', [
            'merchant_id' => $merchant->id,
            'domain' => 'premium.example.test',
            'name' => 'Premium theme',
            'theme' => 'premium',
        ])->assertCreated()
            ->assertJsonPath('theme', 'premium');
    }

    public function test_admin_can_save_store_telegram_bot_settings(): void
    {
        $token = $this->adminToken();
        $merchant = Merchant::factory()->create();

        $create = $this->withToken($token)->postJson('/api/admin/stores', [
            'merchant_id' => $merchant->id,
            'domain' => 'telegram.example.test',
            'name' => 'Telegram Store',
            'telegram_bot_name' => '@DemoRetailBot',
            'telegram_bot_token' => '123:SECRET',
            'telegram_dev_auth' => true,
        ]);

        $create->assertCreated()
            ->assertJsonPath('telegram_bot_name', 'DemoRetailBot')
            ->assertJsonPath('telegram_bot_token_set', true)
            ->assertJsonPath('telegram_dev_auth', true)
            ->assertJsonMissingPath('telegram_bot_token');
    }

    public function test_store_domain_must_be_unique(): void
    {
        $token = $this->adminToken();
        $store = Store::factory()->create(['domain' => 'taken.example.test']);

        $this->withToken($token)->postJson('/api/admin/stores', [
            'merchant_id' => $store->merchant_id,
            'domain' => 'taken.example.test',
            'name' => 'Duplicate',
        ])->assertUnprocessable();
    }

    public function test_store_with_categories_cannot_be_deleted(): void
    {
        $token = $this->adminToken();
        $store = Store::factory()->create();
        Category::factory()->create(['store_id' => $store->id]);

        $this->withToken($token)
            ->deleteJson("/api/admin/stores/{$store->id}")
            ->assertUnprocessable();

        $this->assertDatabaseHas('stores', ['id' => $store->id]);
    }

    private function adminToken(): string
    {
        $admin = Admin::factory()->create();

        return $this->postJson('/api/admin/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->json('access_token');
    }
}
