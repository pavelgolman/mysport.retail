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
            'domain' => 'shop.example.test',
            'name' => 'Main Store',
        ]);

        $create->assertCreated()
            ->assertJsonPath('domain', 'shop.example.test')
            ->assertJsonPath('merchant_id', $merchant->id);

        $id = $create->json('id');

        $this->withToken($token)
            ->getJson('/api/admin/stores?merchant_id='.$merchant->id)
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $id);

        $this->withToken($token)
            ->putJson("/api/admin/stores/{$id}", [
                'merchant_id' => $merchant->id,
                'domain' => 'shop.example.test',
                'name' => 'Updated Store',
            ])
            ->assertOk()
            ->assertJsonPath('name', 'Updated Store');

        $this->withToken($token)
            ->deleteJson("/api/admin/stores/{$id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('stores', ['id' => $id]);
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
