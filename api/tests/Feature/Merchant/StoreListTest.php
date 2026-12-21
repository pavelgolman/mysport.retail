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
