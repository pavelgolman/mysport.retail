<?php

namespace Tests\Feature;

use App\Enums\ProductStockTransactionType;
use App\Models\Category;
use App\Models\Merchant;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Settings;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ImportPromProductsCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_imports_products_creates_warehouse_and_receives_stock(): void
    {
        Storage::fake('s3-public');
        $this->fakePromCatalog();
        Settings::current()->update([
            'brightdata_api_key' => 'testing-brightdata-key',
            'brightdata_zone' => 'testing-unlocker',
            'brightdata_country' => 'ua',
        ]);

        $merchant = Merchant::factory()->create(['key' => 'domtkani']);
        $store = Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => 'shop.retail.mysport.global',
        ]);
        $parent = Category::factory()->create([
            'store_id' => $store->id,
            'name' => 'Тканини',
            'external_id' => '10',
        ]);
        $child = Category::factory()->childOf($parent)->create([
            'name' => 'Поплін',
            'external_id' => '20',
        ]);

        $this->artisan('prom:import-products', ['merchant' => 'domtkani'])
            ->assertSuccessful();

        $product = Product::query()->where('store_id', $store->id)->where('external_id', '100')->firstOrFail();
        $warehouse = Warehouse::query()->where('store_id', $store->id)->where('name', 'Склад')->firstOrFail();
        $stock = ProductStock::query()->where('product_id', $product->id)->where('warehouse_id', $warehouse->id)->firstOrFail();

        $this->assertSame('Тканина Поплін', $product->name);
        $this->assertSame('Опис попліну', $product->description);
        $this->assertEqualsCanonicalizing([$parent->id, $child->id], $product->categories()->pluck('categories.id')->all());
        $this->assertCount(1, $product->getMedia('photos'));
        $this->assertSame($product->getFirstMedia('photos')?->id, $product->main_media_id);
        $this->assertSame('220.00', $stock->price);
        $this->assertSame(100, $stock->quantity);
        $this->assertSame(0, $stock->sold);
        $this->assertSame(100, $stock->left);
        $this->assertDatabaseHas('product_stock_transactions', [
            'product_stock_id' => $stock->id,
            'quantity' => 100,
            'type' => ProductStockTransactionType::Receiving->value,
        ]);

        Http::assertSent(function (Request $request): bool {
            return $request->url() === 'https://ub.api.brightdata.com/request'
                && $request['url'] === 'https://domtkanidnepr.prom.ua/sitemap.xml';
        });
        Http::assertSent(function (Request $request): bool {
            return $request->url() === 'https://ub.api.brightdata.com/request'
                && $request['url'] === 'https://domtkanidnepr.prom.ua/ua/p100-poplin';
        });
        Http::assertSent(function (Request $request): bool {
            return $request->method() === 'GET'
                && str_starts_with($request->url(), 'https://images.prom.ua/');
        });
        Http::assertNotSent(function (Request $request): bool {
            return $request->method() === 'GET'
                && str_contains($request->url(), 'domtkanidnepr.prom.ua');
        });
        Http::assertNotSent(function (Request $request): bool {
            return $request->url() === 'https://ub.api.brightdata.com/request'
                && str_starts_with((string) $request['url'], 'https://images.prom.ua/');
        });

        $this->artisan('prom:import-products', ['merchant' => 'domtkani'])
            ->assertSuccessful();

        $this->assertSame(1, ProductStock::query()->where('product_id', $product->id)->count());
        $this->assertSame(100, $stock->refresh()->quantity);
        $this->assertSame(1, $stock->transactions()->count());
    }

    public function test_it_fails_when_brightdata_credentials_are_missing(): void
    {
        Settings::current()->update([
            'brightdata_api_key' => null,
            'brightdata_zone' => null,
        ]);

        $merchant = Merchant::factory()->create(['key' => 'domtkani']);
        $store = Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => 'shop.retail.mysport.global',
        ]);
        Category::factory()->create([
            'store_id' => $store->id,
            'name' => 'Тканини',
            'external_id' => '10',
        ]);

        Http::preventStrayRequests();

        $this->artisan('prom:import-products', ['merchant' => 'domtkani'])
            ->expectsOutputToContain('Bright Data API key and zone are required')
            ->assertFailed();
    }

    private function fakePromCatalog(): void
    {
        Http::preventStrayRequests();

        Http::fake(function (Request $request) {
            if ($request->url() === 'https://ub.api.brightdata.com/request') {
                return match ($request['url'] ?? null) {
                    'https://domtkanidnepr.prom.ua/sitemap.xml' => Http::response($this->sitemapIndex(), 200),
                    'https://domtkanidnepr.prom.ua/sitemap_products-0.xml' => Http::response($this->productsSitemap(), 200),
                    'https://domtkanidnepr.prom.ua/ua/p100-poplin' => Http::response($this->productPage(), 200),
                    default => Http::response('Unexpected Bright Data target', 500),
                };
            }

            if (str_starts_with($request->url(), 'https://images.prom.ua/')) {
                return Http::response($this->jpeg(), 200, ['Content-Type' => 'image/jpeg']);
            }

            return Http::response('Unexpected request '.$request->url(), 500);
        });
    }

    private function productPage(): string
    {
        $product = json_encode([
            '@context' => 'http://schema.org',
            '@type' => 'Product',
            'name' => 'Тканина Поплін',
            'image' => 'https://images.prom.ua/555_w500_h500_poplin.jpg',
            'description' => 'Опис попліну',
            'offers' => ['price' => '220.00'],
        ], JSON_UNESCAPED_UNICODE);

        $crumbs = json_encode([
            '@context' => 'http://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => [
                ['item' => ['@id' => '/ua/g10-tkani', 'name' => 'Тканини']],
                ['item' => ['@id' => '/ua/g20-poplin', 'name' => 'Поплін']],
                ['item' => ['@id' => '/ua/p100-poplin', 'name' => 'Тканина Поплін']],
            ],
        ], JSON_UNESCAPED_UNICODE);

        return <<<HTML
            <html>
            <head>
                <meta property="og:image" content="https://images.prom.ua/555_w640_h640_poplin.jpg"/>
                <script type="application/ld+json">{$product}</script>
                <script type="application/ld+json">{$crumbs}</script>
            </head>
            <body>
                <h1>Тканина Поплін</h1>
                <a class="js-product-gallery-overlay" href="https://images.prom.ua/555_poplin.jpg" data-cspgo-image-id="555"></a>
            </body>
            </html>
            HTML;
    }

    private function sitemapIndex(): string
    {
        return <<<'XML'
            <?xml version="1.0" encoding="UTF-8"?>
            <sitemapindex>
                <sitemap><loc>https://domtkanidnepr.prom.ua/sitemap_products-0.xml</loc></sitemap>
            </sitemapindex>
            XML;
    }

    private function productsSitemap(): string
    {
        return <<<'XML'
            <?xml version="1.0" encoding="UTF-8"?>
            <urlset>
                <url><loc>https://domtkanidnepr.prom.ua/p100-poplin</loc></url>
                <url><loc>https://domtkanidnepr.prom.ua/ua/p100-poplin</loc></url>
            </urlset>
            XML;
    }

    private function jpeg(): string
    {
        return base64_decode('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=');
    }
}
