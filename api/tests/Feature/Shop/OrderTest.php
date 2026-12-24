<?php

namespace Tests\Feature\Shop;

use App\Models\Customer;
use App\Models\Merchant;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Store;
use App\Support\ShopCustomer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_requires_customer_token(): void
    {
        $this->store('shop.orders.guest.test');

        $this->withHeaders(['Referer' => 'https://shop.orders.guest.test/'])
            ->getJson('/api/shop/orders')
            ->assertUnauthorized();
    }

    public function test_lists_only_own_orders_of_the_current_store(): void
    {
        $store = $this->store('shop.orders.test');
        $customer = Customer::factory()->create(['merchant_id' => $store->merchant_id]);
        $order = $this->order($store, $customer, ['status' => 'processing']);
        $product = Product::factory()->create(['store_id' => $store->id]);
        OrderItem::factory()->create(['order_id' => $order->id, 'product_id' => $product->id, 'name' => 'Сатин']);

        $this->order($store, Customer::factory()->create(['merchant_id' => $store->merchant_id]));
        $this->order(Store::factory()->create(['merchant_id' => $store->merchant_id]), $customer);

        $this->withHeaders($this->headers('shop.orders.test', $customer))
            ->getJson('/api/shop/orders')
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $order->id)
            ->assertJsonPath('data.0.status', 'processing')
            ->assertJsonPath('data.0.items.0.name', 'Сатин')
            ->assertJsonPath('data.0.items.0.product_id', $product->id);
    }

    public function test_shows_own_order_and_hides_foreign_one(): void
    {
        $store = $this->store('shop.order.test');
        $customer = Customer::factory()->create(['merchant_id' => $store->merchant_id]);
        $own = $this->order($store, $customer);
        $foreign = $this->order($store, Customer::factory()->create(['merchant_id' => $store->merchant_id]));
        $headers = $this->headers('shop.order.test', $customer);

        $this->withHeaders($headers)->getJson('/api/shop/orders/'.$own->id)->assertOk()->assertJsonPath('id', $own->id);
        $this->withHeaders($headers)->getJson('/api/shop/orders/'.$foreign->id)->assertNotFound();
    }

    private function store(string $host): Store
    {
        return Store::factory()->create([
            'merchant_id' => Merchant::factory()->create()->id,
            'domain' => $host,
        ]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function order(Store $store, Customer $customer, array $attributes = []): Order
    {
        return Order::factory()->create([
            'merchant_id' => $store->merchant_id,
            'store_id' => $store->id,
            'customer_id' => $customer->id,
            ...$attributes,
        ]);
    }

    /**
     * @return array<string, string>
     */
    private function headers(string $host, Customer $customer): array
    {
        return [
            'Referer' => 'https://'.$host.'/',
            'Authorization' => 'Bearer '.ShopCustomer::issueToken($customer),
        ];
    }
}
