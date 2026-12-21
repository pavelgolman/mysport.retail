<?php

namespace Tests\Feature\Admin;

use App\Models\Admin;
use App\Models\Merchant;
use App\Models\MerchantUser;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MerchantCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_manage_merchants(): void
    {
        $this->getJson('/api/admin/merchants')->assertUnauthorized();
    }

    public function test_admin_can_crud_merchants_with_settings(): void
    {
        $token = $this->adminToken();

        $create = $this->withToken($token)->postJson('/api/admin/merchants', [
            'key' => 'acme-shop',
            'name' => 'Acme Shop',
            'settings' => [
                'currency' => 'uah',
            ],
        ]);

        $create->assertCreated()
            ->assertJsonPath('key', 'acme-shop')
            ->assertJsonPath('settings.currency', 'UAH')
            ->assertJsonMissingPath('settings.host_promo');

        $id = $create->json('id');

        $this->assertDatabaseHas('merchant_settings', [
            'merchant_id' => $id,
            'currency' => 'UAH',
        ]);

        $this->withToken($token)
            ->getJson('/api/admin/merchants')
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $id);

        $this->withToken($token)
            ->getJson("/api/admin/merchants/{$id}")
            ->assertOk()
            ->assertJsonPath('name', 'Acme Shop');

        $this->withToken($token)
            ->putJson("/api/admin/merchants/{$id}", [
                'key' => 'acme-shop',
                'name' => 'Acme Updated',
                'settings' => [
                    'currency' => 'EUR',
                ],
            ])
            ->assertOk()
            ->assertJsonPath('name', 'Acme Updated')
            ->assertJsonPath('settings.currency', 'EUR');

        $this->withToken($token)
            ->deleteJson("/api/admin/merchants/{$id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('merchants', ['id' => $id]);
        $this->assertDatabaseMissing('merchant_settings', ['merchant_id' => $id]);
    }

    public function test_merchant_with_related_records_cannot_be_deleted(): void
    {
        $token = $this->adminToken();
        $store = Store::factory()->create();

        $this->withToken($token)
            ->deleteJson("/api/admin/merchants/{$store->merchant_id}")
            ->assertUnprocessable();

        $this->assertDatabaseHas('merchants', ['id' => $store->merchant_id]);
    }

    public function test_merchant_user_token_cannot_manage_merchants(): void
    {
        $user = MerchantUser::factory()->create();
        $login = $this->postJson('/api/merchant/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->withToken($login->json('access_token'))
            ->getJson('/api/admin/merchants')
            ->assertUnauthorized();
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
