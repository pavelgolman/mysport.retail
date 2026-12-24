<?php

namespace Tests\Feature\Shop;

use App\Models\Category;
use App\Models\Merchant;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_returns_404_when_referer_is_missing(): void
    {
        $this->getJson('/api/shop')->assertNotFound();
    }

    public function test_returns_shop_bootstrap_with_merchant_currency(): void
    {
        [$merchant, $store] = $this->shopStore('shop.demo.test');
        $merchant->settings()->update(['currency' => 'UAH']);
        $store->saveContacts([
            'phone_display' => '050 111 22 33',
            'phone_tel' => '+380501112233',
            'email' => 'shop@demo.test',
            'address' => 'Demo street 1',
            'hours' => '10:00 - 18:00',
        ]);

        $this->withHeaders(['Referer' => 'https://shop.demo.test/catalog'])
            ->getJson('/api/shop')
            ->assertOk()
            ->assertJsonPath('currency', 'UAH')
            ->assertJsonPath('locale', 'uk')
            ->assertJsonPath('store.id', $store->id)
            ->assertJsonPath('store.theme', 'nest')
            ->assertJsonPath('store.contacts.phone_display', '050 111 22 33')
            ->assertJsonPath('store.contacts.address', 'Demo street 1')
            ->assertJsonPath('merchant.id', $merchant->id);
    }

    public function test_bootstrap_falls_back_to_default_theme_when_store_theme_is_unknown(): void
    {
        [, $store] = $this->shopStore('shop.theme.test');
        $store->forceFill(['theme' => 'unknown'])->save();

        $this->withHeaders(['Referer' => 'https://shop.theme.test/'])
            ->getJson('/api/shop')
            ->assertOk()
            ->assertJsonPath('store.theme', 'nest');
    }

    public function test_lists_only_active_products_of_the_resolved_store(): void
    {
        [, $store] = $this->shopStore('shop.one.test');
        $visible = Product::factory()->create([
            'store_id' => $store->id,
            'name' => 'Лляна тканина',
            'is_active' => true,
        ]);
        Product::factory()->inactive()->create([
            'store_id' => $store->id,
            'name' => 'Прихований товар',
        ]);
        $otherStore = Store::factory()->create();
        Product::factory()->create([
            'store_id' => $otherStore->id,
            'name' => 'Чужий товар',
        ]);

        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        ProductStock::factory()->create([
            'product_id' => $visible->id,
            'warehouse_id' => $warehouse->id,
            'price' => 120.5,
            'quantity' => 8,
            'sold' => 1,
        ]);

        $this->withHeaders(['Referer' => 'https://shop.one.test/'])
            ->getJson('/api/shop/products')
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.name', 'Лляна тканина')
            ->assertJsonPath('data.0.price', '120.50')
            ->assertJsonPath('data.0.in_stock', true)
            ->assertJsonMissing(['Прихований товар'])
            ->assertJsonMissing(['Чужий товар']);
    }

    public function test_filters_products_by_category_and_search(): void
    {
        [, $store] = $this->shopStore('shop.filter.test');
        $linen = Category::factory()->create(['store_id' => $store->id, 'name' => 'Льон']);
        $cotton = Category::factory()->create(['store_id' => $store->id, 'name' => 'Бавовна']);
        $match = Product::factory()->create(['store_id' => $store->id, 'name' => 'Льон натуральний']);
        $other = Product::factory()->create(['store_id' => $store->id, 'name' => 'Ситець']);
        $match->categories()->sync([$linen->id]);
        $other->categories()->sync([$cotton->id]);

        $this->withHeaders(['Referer' => 'https://shop.filter.test/'])
            ->getJson('/api/shop/products?'.http_build_query([
                'category_id' => $linen->id,
                'q' => 'Льон',
            ]))
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $match->id);
    }

    public function test_filters_products_by_parent_category_including_descendants(): void
    {
        [, $store] = $this->shopStore('shop.parent.test');
        $fabrics = Category::factory()->create(['store_id' => $store->id, 'name' => 'Тканини']);
        $linen = Category::factory()->create([
            'store_id' => $store->id,
            'name' => 'Льон',
            'parent_id' => $fabrics->id,
        ]);
        $match = Product::factory()->create(['store_id' => $store->id, 'name' => 'Льон натуральний']);
        $other = Product::factory()->create(['store_id' => $store->id, 'name' => 'Блискавка']);
        $match->categories()->sync([$linen->id]);
        $other->categories()->sync([]);

        $this->withHeaders(['Referer' => 'https://shop.parent.test/'])
            ->getJson('/api/shop/products?category_id='.$fabrics->id)
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $match->id)
            ->assertJsonMissing(['Блискавка']);
    }

    public function test_stock_filters_match_a_single_variant(): void
    {
        [, $store] = $this->shopStore('shop.stockfilter.test');
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        $match = Product::factory()->create(['store_id' => $store->id]);
        $soldOut = Product::factory()->create(['store_id' => $store->id]);
        $split = Product::factory()->create(['store_id' => $store->id]);

        $stock = fn (Product $product, string $color, string $size, float $price, int $sold) => ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'color' => $color,
            'size' => $size,
            'price' => $price,
            'quantity' => 5,
            'sold' => $sold,
        ]);
        $stock($match, 'Синій', 'M', 100, 0);
        $stock($soldOut, 'Синій', 'M', 100, 5);
        $stock($split, 'Синій', 'L', 100, 0);
        $stock($split, 'Білий', 'M', 100, 0);

        $this->withHeaders(['Referer' => 'https://shop.stockfilter.test/'])
            ->getJson('/api/shop/products?'.http_build_query([
                'in_stock' => 1,
                'colors' => ['Синій'],
                'sizes' => ['M'],
                'price_min' => 50,
                'price_max' => 150,
            ]))
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $match->id);
    }

    public function test_categories_include_the_main_image(): void
    {
        [, $store] = $this->shopStore('shop.categories.test');
        Category::factory()->create(['store_id' => $store->id]);

        $this->withHeaders(['Referer' => 'https://shop.categories.test/'])
            ->getJson('/api/shop/categories')
            ->assertOk()
            ->assertJsonStructure(['data' => [['id', 'name', 'main_image']]]);
    }

    public function test_sorts_products_by_popularity(): void
    {
        [, $store] = $this->shopStore('shop.popular.test');
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        $popular = Product::factory()->create(['store_id' => $store->id]);
        $quiet = Product::factory()->create(['store_id' => $store->id]);
        $withoutStock = Product::factory()->create(['store_id' => $store->id]);
        ProductStock::factory()->create(['product_id' => $popular->id, 'warehouse_id' => $warehouse->id, 'quantity' => 9, 'sold' => 7]);
        ProductStock::factory()->create(['product_id' => $quiet->id, 'warehouse_id' => $warehouse->id, 'quantity' => 9, 'sold' => 1]);

        $response = $this->withHeaders(['Referer' => 'https://shop.popular.test/'])
            ->getJson('/api/shop/products?sort=popular')
            ->assertOk();

        $this->assertSame([$popular->id, $quiet->id, $withoutStock->id], $response->json('data.*.id'));
    }

    public function test_returns_filter_values_for_active_products_of_the_category(): void
    {
        [, $store] = $this->shopStore('shop.facets.test');
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        $category = Category::factory()->create(['store_id' => $store->id]);
        $visible = Product::factory()->create(['store_id' => $store->id]);
        $hidden = Product::factory()->inactive()->create(['store_id' => $store->id]);
        $outside = Product::factory()->create(['store_id' => $store->id]);
        $visible->categories()->sync([$category->id]);
        $hidden->categories()->sync([$category->id]);

        foreach ([[$visible, 'Red', 'M', 50], [$visible, 'Blue', null, 90], [$hidden, 'Green', 'S', 10], [$outside, 'Black', 'XL', 500]] as [$product, $color, $size, $price]) {
            ProductStock::factory()->create([
                'product_id' => $product->id,
                'warehouse_id' => $warehouse->id,
                'color' => $color,
                'size' => $size,
                'price' => $price,
            ]);
        }

        $this->withHeaders(['Referer' => 'https://shop.facets.test/'])
            ->getJson('/api/shop/products/filters?category_id='.$category->id)
            ->assertOk()
            ->assertExactJson([
                'colors' => ['Blue', 'Red'],
                'sizes' => ['M'],
                'price_min' => '50.00',
                'price_max' => '90.00',
            ]);
    }

    public function test_returns_404_for_product_from_another_store(): void
    {
        $this->shopStore('shop.show.test');
        $foreign = Product::factory()->create();

        $this->withHeaders(['Referer' => 'https://shop.show.test/'])
            ->getJson('/api/shop/products/'.$foreign->id)
            ->assertNotFound();
    }

    /**
     * @return array{0: Merchant, 1: Store}
     */
    private function shopStore(string $host): array
    {
        $merchant = Merchant::factory()->create();
        $store = Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => $host,
        ]);

        return [$merchant, $store];
    }
}
