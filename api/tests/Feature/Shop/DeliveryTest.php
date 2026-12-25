<?php

namespace Tests\Feature\Shop;

use App\Models\Admin;
use App\Models\Merchant;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class DeliveryTest extends TestCase
{
    use RefreshDatabase;

    public function test_shop_lists_only_enabled_delivery_methods(): void
    {
        $store = $this->shopStore('shop.delivery.list.test');
        $store->contact->update(['address' => 'Дніпро, вул. Тестова, 1', 'hours' => '10:00–19:00']);
        $store->saveDeliverySettings([
            'delivery_novaposhta' => true,
            'delivery_pickup' => true,
            'novaposhta_api_key' => 'np-key',
        ]);

        $this->withHeaders(['Referer' => 'https://shop.delivery.list.test/'])
            ->getJson('/api/shop/delivery')
            ->assertOk()
            ->assertJsonPath('data.0.id', 'novaposhtaua')
            ->assertJsonPath('data.0.lookup', true)
            ->assertJsonPath('data.1.id', 'pickup')
            ->assertJsonPath('data.1.address', 'Дніпро, вул. Тестова, 1')
            ->assertJsonPath('data.1.contacts.0.id', $store->contact->id)
            ->assertJsonPath('data.1.contacts.0.address', 'Дніпро, вул. Тестова, 1')
            ->assertJsonMissing(['id' => 'ukrposhta']);
    }

    public function test_nova_poshta_city_search_uses_store_api_key(): void
    {
        Http::preventStrayRequests();
        Http::fake([
            'https://api.novaposhta.ua/v2.0/json/' => Http::response([
                'success' => true,
                'data' => [[
                    'Addresses' => [[
                        'Present' => 'м. Київ, Київська обл.',
                        'DeliveryCity' => 'city-kyiv',
                        'Ref' => 'settlement-kyiv',
                    ]],
                ]],
            ]),
        ]);

        $store = $this->shopStore('shop.delivery.np.test');
        $store->saveDeliverySettings([
            'delivery_novaposhta' => true,
            'novaposhta_api_key' => 'np-key',
        ]);

        $this->withHeaders(['Referer' => 'https://shop.delivery.np.test/'])
            ->getJson('/api/shop/delivery/novaposhtaua/cities?'.http_build_query(['q' => 'Kyiv']))
            ->assertOk()
            ->assertJsonPath('data.0.id', 'city-kyiv')
            ->assertJsonPath('data.0.name', 'м. Київ, Київська обл.');

        Http::assertSent(function ($request): bool {
            return $request['apiKey'] === 'np-key'
                && $request['calledMethod'] === 'searchSettlements'
                && $request['methodProperties']['CityName'] === 'Kyiv';
        });
    }

    public function test_checkout_requires_enabled_method_and_saves_carrier_destination(): void
    {
        $store = $this->shopStore('shop.delivery.checkout.test');
        $store->saveDeliverySettings(['delivery_novaposhta' => true, 'delivery_pickup' => true]);
        $headers = $this->readyCart($store, 'shop.delivery.checkout.test');

        $this->withHeaders($headers)
            ->postJson('/api/shop/checkout', [
                'name' => 'Іван',
                'email' => 'ivan@example.com',
                'phone' => '+380501112233',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['delivery_method']);

        $this->withHeaders($headers)
            ->postJson('/api/shop/checkout', [
                'name' => 'Іван',
                'email' => 'ivan@example.com',
                'phone' => '+380501112233',
                'delivery_method' => 'ukrposhta',
                'delivery_city' => 'Київ',
                'delivery_point' => '01001',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['delivery_method']);

        $this->withHeaders($headers)
            ->postJson('/api/shop/checkout', [
                'name' => 'Іван',
                'email' => 'ivan@example.com',
                'phone' => '+380501112233',
                'delivery_method' => 'novaposhtaua',
                'delivery_city' => 'м. Київ',
                'delivery_city_ref' => 'city-kyiv',
                'delivery_point' => 'Відділення №1',
                'delivery_point_ref' => 'wh-1',
            ])
            ->assertCreated()
            ->assertJsonPath('delivery.delivery_method', 'novaposhtaua')
            ->assertJsonPath('delivery.delivery_city', 'м. Київ')
            ->assertJsonPath('delivery.delivery_point', 'Відділення №1');

        $this->assertDatabaseHas('order_deliveries', [
            'delivery_method' => 'novaposhtaua',
            'delivery_city_ref' => 'city-kyiv',
            'delivery_point_ref' => 'wh-1',
        ]);
    }

    public function test_pickup_checkout_snapshots_store_address(): void
    {
        $store = $this->shopStore('shop.delivery.pickup.test');
        $store->contact->update(['address' => 'Дніпро, проспект Яворницького, 100']);
        $store->saveDeliverySettings(['delivery_pickup' => true]);
        $headers = $this->readyCart($store, 'shop.delivery.pickup.test');

        $this->withHeaders($headers)
            ->postJson('/api/shop/checkout', [
                'name' => 'Іван',
                'email' => 'ivan@example.com',
                'delivery_method' => 'pickup',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['store_contact_id']);

        $this->withHeaders($headers)
            ->postJson('/api/shop/checkout', [
                'name' => 'Іван',
                'email' => 'ivan@example.com',
                'delivery_method' => 'pickup',
                'store_contact_id' => $store->contact->id,
            ])
            ->assertCreated()
            ->assertJsonPath('delivery.delivery_method', 'pickup')
            ->assertJsonPath('delivery.store_contact_id', $store->contact->id)
            ->assertJsonPath('delivery.delivery_address', 'Дніпро, проспект Яворницького, 100');

        $this->assertDatabaseHas('order_deliveries', [
            'delivery_method' => 'pickup',
            'store_contact_id' => $store->contact->id,
            'delivery_address' => 'Дніпро, проспект Яворницького, 100',
        ]);
    }

    public function test_admin_can_toggle_delivery_methods_without_exposing_keys(): void
    {
        $admin = Admin::factory()->create();
        $token = $this->postJson('/api/admin/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->json('access_token');
        $store = Store::factory()->create();

        $this->withToken($token)
            ->putJson("/api/admin/stores/{$store->id}/delivery", [
                'delivery_novaposhta' => true,
                'delivery_meest' => true,
                'delivery_ukrposhta' => false,
                'delivery_pickup' => true,
                'novaposhta_api_key' => 'np-secret',
                'ukrposhta_bearer' => 'up-secret',
                'meest_login' => 'meest-user',
                'meest_password' => 'meest-secret',
            ])
            ->assertOk()
            ->assertJsonPath('delivery.delivery_novaposhta', true)
            ->assertJsonPath('delivery.delivery_meest', true)
            ->assertJsonPath('delivery.delivery_ukrposhta', false)
            ->assertJsonPath('delivery.delivery_pickup', true)
            ->assertJsonPath('delivery.novaposhta_api_key_set', true)
            ->assertJsonPath('delivery.ukrposhta_bearer_set', true)
            ->assertJsonPath('delivery.meest_login', 'meest-user')
            ->assertJsonPath('delivery.meest_password_set', true)
            ->assertJsonMissing(['novaposhta_api_key' => 'np-secret'])
            ->assertJsonMissing(['meest_password' => 'meest-secret']);

        $this->withToken($token)
            ->putJson("/api/admin/stores/{$store->id}/delivery", [
                'delivery_novaposhta' => true,
                'novaposhta_api_key' => '',
            ])
            ->assertOk()
            ->assertJsonPath('delivery.novaposhta_api_key_set', true);

        $this->assertSame('np-secret', $store->fresh()->resolvedDeliverySettings()->novaposhta_api_key);
        $this->assertDatabaseHas('store_delivery_settings', [
            'store_id' => $store->id,
            'delivery_novaposhta' => true,
            'meest_login' => 'meest-user',
        ]);
    }

    private function shopStore(string $host): Store
    {
        $merchant = Merchant::factory()->create();

        return Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => $host,
        ]);
    }

    /**
     * @return array<string, string>
     */
    private function readyCart(Store $store, string $host): array
    {
        $product = Product::factory()->create(['store_id' => $store->id]);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        $stock = ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'price' => 50,
            'quantity' => 3,
            'sold' => 0,
        ]);

        $session = $this->withHeaders(['Referer' => 'https://'.$host.'/'])
            ->postJson('/api/shop/session');
        $headers = [
            'Referer' => 'https://'.$host.'/',
            'Authorization' => 'Bearer '.$session->json('access_token'),
        ];

        $this->withHeaders($headers)->postJson('/api/shop/cart/items', [
            'product_id' => $product->id,
            'product_stock_id' => $stock->id,
            'quantity' => 1,
        ]);

        return $headers;
    }
}
