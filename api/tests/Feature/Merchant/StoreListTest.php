<?php

namespace Tests\Feature\Merchant;

use App\Models\Admin;
use App\Models\Merchant;
use App\Models\MerchantUser;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StoreListTest extends TestCase
{
    use RefreshDatabase;

    public function test_merchant_sees_only_own_stores_ordered_by_id(): void
    {
        $merchant = Merchant::factory()->create();
        $other = Merchant::factory()->create();
        $user = MerchantUser::factory()->create(['merchant_id' => $merchant->id]);

        $first = Store::factory()->create(['merchant_id' => $merchant->id, 'name' => 'First']);
        $second = Store::factory()->create(['merchant_id' => $merchant->id, 'name' => 'Second']);
        Store::factory()->create(['merchant_id' => $other->id, 'name' => 'Other']);

        $this->withToken($this->merchantToken($user))
            ->getJson('/api/merchant/stores')
            ->assertOk()
            ->assertJsonPath('total', 2)
            ->assertJsonPath('data.0.id', $first->id)
            ->assertJsonPath('data.1.id', $second->id);
    }

    public function test_merchant_can_update_own_store_contacts(): void
    {
        $merchant = Merchant::factory()->create();
        $user = MerchantUser::factory()->create(['merchant_id' => $merchant->id]);
        $store = Store::factory()->create(['merchant_id' => $merchant->id]);

        $this->withToken($this->merchantToken($user))
            ->putJson("/api/merchant/stores/{$store->id}", [
                'landing_domain' => 'Promo.Demo.Test',
                'contacts' => [
                    'phone_display' => '050 111 22 33',
                    'email' => 'shop@demo.test',
                    'address' => 'Demo street 1',
                ],
            ])
            ->assertOk()
            ->assertJsonPath('landing_domain', $store->landing_domain)
            ->assertJsonPath('contacts.phone_display', '050 111 22 33')
            ->assertJsonPath('contacts.email', 'shop@demo.test');

        $this->assertDatabaseHas('stores', [
            'id' => $store->id,
            'landing_domain' => $store->landing_domain,
        ]);
    }

    public function test_merchant_cannot_update_another_store(): void
    {
        $merchant = Merchant::factory()->create();
        $user = MerchantUser::factory()->create(['merchant_id' => $merchant->id]);
        $foreign = Store::factory()->create();

        $this->withToken($this->merchantToken($user))
            ->putJson("/api/merchant/stores/{$foreign->id}", [
                'contacts' => ['phone_display' => '000'],
            ])
            ->assertNotFound();
    }

    public function test_admin_token_cannot_list_merchant_stores(): void
    {
        $admin = Admin::factory()->create();
        $token = $this->postJson('/api/admin/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->json('access_token');

        $this->withToken($token)
            ->getJson('/api/merchant/stores')
            ->assertUnauthorized();
    }

    private function merchantToken(MerchantUser $user): string
    {
        return $this->postJson('/api/merchant/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('access_token');
    }
}
