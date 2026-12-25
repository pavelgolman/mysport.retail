<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\Product;
use App\Models\Settings;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class RefreshPromProductPhotosCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_replaces_product_photos_with_original_prom_images(): void
    {
        Storage::fake('s3-public');
        $this->fakePromCatalog();
        Settings::current()->update([
            'proxy_url' => 'http://user:pass@127.0.0.1:8080',
        ]);

        $merchant = Merchant::factory()->create(['key' => 'domtkani']);
        $store = Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => 'shop.retail.mysport.global',
        ]);
        $product = Product::factory()->create([
            'store_id' => $store->id,
            'external_id' => '100',
            'name' => 'Тканина Поплін',
        ]);

        $tmp = tempnam(sys_get_temp_dir(), 'prom-old-');
        $this->assertNotFalse($tmp);
        file_put_contents($tmp, $this->jpeg());
        $product->addMedia($tmp)->usingFileName('old-thumb.jpg')->toMediaCollection('photos');
        $product->forceFill(['main_media_id' => $product->getFirstMedia('photos')?->id])->save();

        $this->artisan('prom:refresh-product-photos', [
            'merchant' => 'domtkani',
            '--store' => 'shop.retail.mysport.global',
        ])->assertSuccessful();

        $product->refresh();

        $this->assertCount(2, $product->getMedia('photos'));
        $this->assertSame('prom-100-1.jpg', $product->getFirstMedia('photos')?->file_name);
        $this->assertSame('prom-100-2.jpg', $product->getMedia('photos')->last()?->file_name);
        $this->assertSame($product->getFirstMedia('photos')?->id, $product->main_media_id);

        Http::assertSent(function (Request $request): bool {
            return $request->method() === 'GET'
                && $request->url() === 'https://domtkanidnepr.prom.ua/ua/p100-poplin';
        });
        Http::assertSent(function (Request $request): bool {
            return $request->url() === 'https://images.prom.ua/555_poplin.jpg';
        });
        Http::assertSent(function (Request $request): bool {
            return $request->url() === 'https://images.prom.ua/556_poplin-extra.jpg';
        });
        Http::assertNotSent(function (Request $request): bool {
            return str_contains($request->url(), '_w100_h100_');
        });
    }

    public function test_it_fails_when_proxy_url_is_missing(): void
    {
        Settings::current()->update([
            'proxy_url' => null,
        ]);

        $merchant = Merchant::factory()->create(['key' => 'domtkani']);
        Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => 'shop.retail.mysport.global',
        ]);

        Http::preventStrayRequests();

        $this->artisan('prom:refresh-product-photos', ['merchant' => 'domtkani'])
            ->expectsOutputToContain('Proxy URL is required')
            ->assertFailed();
    }

    private function fakePromCatalog(): void
    {
        Http::preventStrayRequests();

        Http::fake([
            'https://domtkanidnepr.prom.ua/sitemap.xml' => Http::response($this->sitemapIndex(), 200),
            'https://domtkanidnepr.prom.ua/sitemap_products-0.xml' => Http::response($this->productsSitemap(), 200),
            'https://domtkanidnepr.prom.ua/ua/p100-poplin' => Http::response($this->productPage(), 200),
            'https://images.prom.ua/*' => Http::response($this->jpeg(), 200, ['Content-Type' => 'image/jpeg']),
        ]);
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

        return <<<HTML
            <html>
            <head>
                <meta property="og:image" content="https://images.prom.ua/555_w640_h640_poplin.jpg"/>
                <script type="application/ld+json">{$product}</script>
            </head>
            <body>
                <h1>Тканина Поплін</h1>
                <a class="js-product-gallery-overlay" href="https://images.prom.ua/555_poplin.jpg" data-cspgo-image-id="555"></a>
                <img src="https://images.prom.ua/556_w100_h100_poplin-extra.jpg" data-cspgo-image-id="556"/>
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
