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
                'host_promo' => 'Promo.Acme.Test',
                'host_shop' => 'shop.acme.test',
            ],
        ]);

        $create->assertCreated()
            ->assertJsonPath('key', 'acme-shop')
            ->assertJsonPath('settings.host_promo', 'promo.acme.test')
            ->assertJsonPath('settings.host_shop', 'shop.acme.test');

        $id = $create->json('id');

        $this->assertDatabaseHas('merchant_settings', [
            'merchant_id' => $id,
            'host_promo' => 'promo.acme.test',
            'host_shop' => 'shop.acme.test',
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
                    'host_promo' => 'promo.acme.test',
                    'host_shop' => '',
                ],
            ])
            ->assertOk()
            ->assertJsonPath('name', 'Acme Updated')
            ->assertJsonPath('settings.host_shop', null);

        $this->withToken($token)
            ->deleteJson("/api/admin/merchants/{$id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('merchants', ['id' => $id]);
        $this->assertDatabaseMissing('merchant_settings', ['merchant_id' => $id]);
    }

    public function test_merchant_hosts_must_be_unique(): void
    {
        $token = $this->adminToken();
        $merchant = Merchant::factory()->create();
        $merchant->settings()->update([
            'host_promo' => 'promo.taken.test',
            'host_shop' => 'shop.taken.test',
        ]);

        $this->withToken($token)->postJson('/api/admin/merchants', [
            'key' => 'other-shop',
            'name' => 'Other',
            'settings' => [
                'host_promo' => 'promo.taken.test',
            ],
        ])->assertUnprocessable();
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
