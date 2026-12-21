<?php

namespace Tests\Feature\Admin;

use App\Models\Admin;
use App\Models\Merchant;
use App\Models\MerchantUser;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MerchantUserCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_crud_merchant_users(): void
    {
        $token = $this->adminToken();
        $merchant = Merchant::factory()->create();

        $create = $this->withToken($token)->postJson('/api/admin/merchant-users', [
            'merchant_id' => $merchant->id,
            'name' => 'Owner',
            'email' => 'owner@example.test',
            'phone' => '+380501112233',
            'password' => 'password',
        ]);

        $create->assertCreated()
            ->assertJsonPath('email', 'owner@example.test')
            ->assertJsonPath('merchant_id', $merchant->id)
            ->assertJsonMissingPath('password');

        $id = $create->json('id');

        $this->withToken($token)
            ->getJson('/api/admin/merchant-users?merchant_id='.$merchant->id)
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $id);

        $this->withToken($token)
            ->putJson("/api/admin/merchant-users/{$id}", [
                'merchant_id' => $merchant->id,
                'name' => 'Owner Updated',
                'email' => 'owner@example.test',
                'phone' => '+380501112233',
                'status' => 'blocked',
            ])
            ->assertOk()
            ->assertJsonPath('name', 'Owner Updated')
            ->assertJsonPath('status', 'blocked');

        $this->withToken($token)
            ->deleteJson("/api/admin/merchant-users/{$id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('merchant_users', ['id' => $id]);
    }

    public function test_merchant_user_email_must_be_unique(): void
    {
        $token = $this->adminToken();
        $user = MerchantUser::factory()->create(['email' => 'taken@example.test']);

        $this->withToken($token)->postJson('/api/admin/merchant-users', [
            'merchant_id' => $user->merchant_id,
            'name' => 'Duplicate',
            'email' => 'taken@example.test',
            'password' => 'password',
        ])->assertUnprocessable();
    }

    public function test_created_merchant_user_can_login(): void
    {
        $token = $this->adminToken();
        $merchant = Merchant::factory()->create();

        $this->withToken($token)->postJson('/api/admin/merchant-users', [
            'merchant_id' => $merchant->id,
            'name' => 'Owner',
            'email' => 'login-owner@example.test',
            'password' => 'password',
        ])->assertCreated();

        $this->postJson('/api/merchant/auth/login', [
            'email' => 'login-owner@example.test',
            'password' => 'password',
        ])->assertOk();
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
