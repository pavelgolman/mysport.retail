<?php

namespace Tests\Feature\Merchant;

use App\Models\Customer;
use App\Models\Merchant;
use App\Models\MerchantUser;
use App\Models\Order;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderCustomerTest extends TestCase
{
    use RefreshDatabase;

    public function test_merchant_sees_own_orders_customers_and_dashboard(): void
    {
        [$token, $store, $merchant] = $this->merchantStore();
        Product::factory()->create(['store_id' => $store->id]);
        $customer = Customer::factory()->create([
            'merchant_id' => $merchant->id,
            'name' => 'Олена',
            'email' => 'olena@example.test',
        ]);
        $order = Order::factory()->create([
            'merchant_id' => $merchant->id,
            'store_id' => $store->id,
            'customer_id' => $customer->id,
            'name' => 'Олена',
            'status' => 'new',
            'total' => 150,
        ]);

        $this->withToken($token)
            ->getJson('/api/merchant/dashboard')
            ->assertOk()
            ->assertJsonPath('products_count', 1)
            ->assertJsonPath('orders_count', 1)
            ->assertJsonPath('orders_new_count', 1)
            ->assertJsonPath('customers_count', 1);

        $this->withToken($token)
            ->getJson('/api/merchant/orders')
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $order->id);

        $this->withToken($token)
            ->patchJson("/api/merchant/orders/{$order->id}", ['status' => 'processing'])
            ->assertOk()
            ->assertJsonPath('status', 'processing');

        $this->withToken($token)
            ->getJson('/api/merchant/customers')
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.email', 'olena@example.test');
    }

    public function test_merchant_cannot_open_another_merchant_order(): void
    {
        [$token] = $this->merchantStore();
        $foreign = Order::factory()->create();

        $this->withToken($token)
            ->getJson("/api/merchant/orders/{$foreign->id}")
            ->assertNotFound();
    }

    /**
     * @return array{0: string, 1: Store, 2: Merchant}
     */
    private function merchantStore(): array
    {
        $merchant = Merchant::factory()->create();
        $user = MerchantUser::factory()->create(['merchant_id' => $merchant->id]);
        $store = Store::factory()->create(['merchant_id' => $merchant->id]);

        $token = $this->postJson('/api/merchant/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('access_token');

        return [$token, $store, $merchant];
    }
}
