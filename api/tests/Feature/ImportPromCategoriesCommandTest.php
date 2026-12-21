<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Merchant;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ImportPromCategoriesCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_imports_category_tree_and_photos(): void
    {
        Storage::fake('s3-public');

        $merchant = Merchant::factory()->create(['key' => 'domtkani']);
        $store = Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => 'shop.retail.mysport.global',
        ]);

        Http::fake([
            'https://domtkanidnepr.prom.ua/sitemap.xml' => Http::response($this->sitemapIndex(), 200),
            'https://domtkanidnepr.prom.ua/sitemap_groups-0.xml' => Http::response($this->groupsSitemap(), 200),
            'https://domtkanidnepr.prom.ua/ua/g10-tkani' => Http::response($this->groupPage(
                'Тканини',
                [
                    ['/ua/', 'Shop'],
                    ['/ua/product_list', 'Catalog'],
                    ['/ua/g10-tkani', 'Тканини'],
                ],
                'https://images.prom.ua/fabrics.jpg',
            ), 200),
            'https://domtkanidnepr.prom.ua/ua/g20-atlas' => Http::response($this->groupPage(
                'Атлас',
                [
                    ['/ua/', 'Shop'],
                    ['/ua/product_list', 'Catalog'],
                    ['/ua/g10-tkani', 'Тканини'],
                    ['/ua/g20-atlas', 'Атлас'],
                ],
                'https://images.prom.ua/atlas.jpg',
            ), 200),
            'https://images.prom.ua/*' => Http::response($this->jpeg(), 200, ['Content-Type' => 'image/jpeg']),
        ]);

        $this->artisan('prom:import-categories', ['merchant' => 'domtkani'])
            ->assertSuccessful();

        $parent = Category::query()->where('store_id', $store->id)->where('external_id', '10')->firstOrFail();
        $child = Category::query()->where('store_id', $store->id)->where('external_id', '20')->firstOrFail();

        $this->assertSame('Тканини', $parent->name);
        $this->assertNull($parent->parent_id);
        $this->assertSame('Атлас', $child->name);
        $this->assertSame($parent->id, $child->parent_id);
        $this->assertCount(1, $parent->getMedia('photos'));
        $this->assertCount(1, $child->getMedia('photos'));
        $this->assertSame($parent->getFirstMedia('photos')?->id, $parent->main_media_id);
        Storage::disk('s3-public')->assertExists($parent->getFirstMedia('photos')->getPathRelativeToRoot());
    }

    /**
     * @param  list<array{0: string, 1: string}>  $crumbs
     */
    private function groupPage(string $title, array $crumbs, string $image): string
    {
        $items = [];

        foreach ($crumbs as $index => [$id, $name]) {
            $items[] = [
                '@type' => 'ListItem',
                'position' => $index + 1,
                'item' => ['@id' => $id, 'name' => $name],
            ];
        }

        $json = json_encode([
            '@context' => 'http://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => $items,
        ], JSON_UNESCAPED_UNICODE);

        return <<<HTML
            <html>
            <head>
                <meta property="og:image" content="{$image}"/>
                <script type="application/ld+json">{$json}</script>
            </head>
            <body><h1>{$title}</h1></body>
            </html>
            HTML;
    }

    private function sitemapIndex(): string
    {
        return <<<'XML'
            <?xml version="1.0" encoding="UTF-8"?>
            <sitemapindex>
                <sitemap><loc>https://domtkanidnepr.prom.ua/sitemap_groups-0.xml</loc></sitemap>
            </sitemapindex>
            XML;
    }

    private function groupsSitemap(): string
    {
        return <<<'XML'
            <?xml version="1.0" encoding="UTF-8"?>
            <urlset>
                <url><loc>https://domtkanidnepr.prom.ua/g10-tkani</loc></url>
                <url><loc>https://domtkanidnepr.prom.ua/ua/g10-tkani</loc></url>
                <url><loc>https://domtkanidnepr.prom.ua/ua/g20-atlas</loc></url>
            </urlset>
            XML;
    }

    private function jpeg(): string
    {
        return base64_decode('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=');
    }
}
