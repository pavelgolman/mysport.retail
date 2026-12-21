<?php

namespace Tests\Feature\Shop;

use App\Models\Customer;
use App\Models\Merchant;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CustomerAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_same_email_can_register_for_different_merchants(): void
    {
        $this->shopStore('shop.a.test');
        $this->shopStore('shop.b.test');

        $this->withHeaders(['Referer' => 'https://shop.a.test/'])
            ->postJson('/api/shop/auth/register', [
                'name' => 'Олена',
                'email' => 'buyer@example.com',
                'password' => 'password',
                'password_confirmation' => 'password',
            ])
            ->assertCreated()
            ->assertJsonPath('token_type', 'bearer')
            ->assertJsonStructure(['access_token', 'expires_in', 'customer'])
            ->assertJsonPath('customer.email', 'buyer@example.com');

        $this->withHeaders(['Referer' => 'https://shop.b.test/'])
            ->postJson('/api/shop/auth/register', [
                'name' => 'Олена',
                'email' => 'buyer@example.com',
                'password' => 'password',
                'password_confirmation' => 'password',
            ])
            ->assertCreated();

        $this->assertSame(2, Customer::query()->where('email', 'buyer@example.com')->count());
    }

    public function test_email_must_be_unique_within_merchant(): void
    {
        [$merchant] = $this->shopStore('shop.unique.test');
        Customer::factory()->create([
            'merchant_id' => $merchant->id,
            'email' => 'buyer@example.com',
        ]);

        $this->withHeaders(['Referer' => 'https://shop.unique.test/'])
            ->postJson('/api/shop/auth/register', [
                'name' => 'Олена',
                'email' => 'buyer@example.com',
                'password' => 'password',
                'password_confirmation' => 'password',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_customer_can_login_only_inside_own_merchant(): void
    {
        [$merchant] = $this->shopStore('shop.login.test');
        $this->shopStore('shop.other-login.test');
        Customer::factory()->create([
            'merchant_id' => $merchant->id,
            'email' => 'buyer@example.com',
            'password' => 'password',
        ]);

        $login = $this->withHeaders(['Referer' => 'https://shop.login.test/'])
            ->postJson('/api/shop/auth/login', [
                'email' => 'buyer@example.com',
                'password' => 'password',
            ]);

        $login->assertOk()
            ->assertJsonPath('token_type', 'bearer')
            ->assertJsonPath('expires_in', 31536000)
            ->assertJsonPath('customer.email', 'buyer@example.com');
        $token = $login->json('access_token');

        $this->withHeaders([
            'Referer' => 'https://shop.login.test/',
            'Authorization' => 'Bearer '.$token,
        ])
            ->getJson('/api/shop/auth/me')
            ->assertOk()
            ->assertJsonPath('email', 'buyer@example.com');

        $this->withHeaders(['Referer' => 'https://shop.other-login.test/'])
            ->postJson('/api/shop/auth/login', [
                'email' => 'buyer@example.com',
                'password' => 'password',
            ])
            ->assertUnauthorized();

        $this->withHeaders([
            'Referer' => 'https://shop.other-login.test/',
            'Authorization' => 'Bearer '.$token,
        ])
            ->getJson('/api/shop/auth/me')
            ->assertUnauthorized();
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
}
