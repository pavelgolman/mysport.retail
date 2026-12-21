<?php

namespace Tests\Feature\Auth;

use App\Models\Admin;
use App\Models\Cashier;
use App\Models\Client;
use App\Models\Manager;
use App\Models\Merchant;
use App\Models\MerchantUser;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JwtAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_each_area_can_login_and_access_its_dashboard(): void
    {
        foreach ($this->accounts() as $area => $account) {
            $login = $this->postJson("/api/{$area}/auth/login", [
                'email' => $account->email,
                'password' => 'password',
            ]);

            $login->assertOk()
                ->assertJsonPath('token_type', 'bearer')
                ->assertJsonMissingPath('user.role')
                ->assertJsonStructure(['access_token', 'expires_in', 'user']);

            $token = $login->json('access_token');

            $this->withToken($token)
                ->getJson("/api/{$area}/dashboard")
                ->assertOk()
                ->assertJsonPath('area', $area);

            $this->withToken($token)
                ->getJson("/api/{$area}/auth/me")
                ->assertOk()
                ->assertJsonPath('email', $account->email);
        }
    }

    public function test_login_uses_only_the_area_table(): void
    {
        $merchantUser = MerchantUser::factory()->create();

        $this->postJson('/api/admin/auth/login', [
            'email' => $merchantUser->email,
            'password' => 'password',
        ])->assertUnauthorized();
    }

    public function test_protected_routes_require_jwt(): void
    {
        $this->getJson('/api/admin/dashboard')->assertUnauthorized();
        $this->getJson('/api/client/auth/me')->assertUnauthorized();
    }

    public function test_token_cannot_access_another_area(): void
    {
        $admin = Admin::factory()->create();
        $token = auth('admin')->login($admin);

        $this->withToken($token)
            ->getJson('/api/cashier/dashboard')
            ->assertUnauthorized();
    }

    public function test_client_can_register_and_receive_jwt(): void
    {
        $merchant = Merchant::factory()->create(['key' => 'demo-store']);

        $response = $this->postJson('/api/client/auth/register', [
            'merchant_key' => $merchant->key,
            'name' => 'New Client',
            'email' => 'new-client@mysport.local',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response->assertCreated()
            ->assertJsonMissingPath('user.role')
            ->assertJsonPath('user.merchant_id', $merchant->id)
            ->assertJsonStructure(['access_token']);

        $this->assertDatabaseHas('clients', [
            'email' => 'new-client@mysport.local',
            'merchant_id' => $merchant->id,
        ]);
    }

    public function test_refresh_and_logout_work_with_jwt_only(): void
    {
        $client = Client::factory()->create();

        $token = $this->postJson('/api/client/auth/login', [
            'email' => $client->email,
            'password' => 'password',
        ])->json('access_token');

        $refresh = $this->withToken($token)
            ->postJson('/api/client/auth/refresh');

        $refresh->assertOk()->assertJsonStructure(['access_token']);

        $newToken = $refresh->json('access_token');

        $this->withToken($newToken)
            ->postJson('/api/client/auth/logout')
            ->assertOk();

        $this->withToken($newToken)
            ->getJson('/api/client/auth/me')
            ->assertUnauthorized();
    }

    public function test_blocked_account_cannot_login(): void
    {
        $admin = Admin::factory()->blocked()->create();

        $this->postJson('/api/admin/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertForbidden();
    }

    /**
     * @return array<string, Admin|Client|MerchantUser|Manager|Cashier>
     */
    private function accounts(): array
    {
        $merchant = Merchant::factory()->create();

        return [
            'admin' => Admin::factory()->create(),
            'client' => Client::factory()->create(['merchant_id' => $merchant->id]),
            'merchant' => MerchantUser::factory()->create(['merchant_id' => $merchant->id]),
            'manager' => Manager::factory()->create(['merchant_id' => $merchant->id]),
            'cashier' => Cashier::factory()->create(['merchant_id' => $merchant->id]),
        ];
    }
}
