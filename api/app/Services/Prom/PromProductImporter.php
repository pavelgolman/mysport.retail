<?php

namespace App\Services\Prom;

use App\Enums\ProductStockTransactionType;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class PromProductImporter
{
    private const USER_AGENT = 'Mozilla/5.0 (compatible; MySportRetailImporter/1.0)';

    private const ORIGINAL_MIN_BYTES = 20_000;

    public function __construct(private PromProxyClient $proxy) {}

    /**
     * @param  callable(int, int): void|null  $progress
     * @return array{created: int, updated: int, photos: int, received: int, skipped: int, failed: int, total: int, warehouse_id: int}
     */
    public function import(
        Store $store,
        string $source,
        string $warehouseName = 'Склад',
        int $stockQuantity = 100,
        bool $refreshPhotos = false,
        ?callable $progress = null,
    ): array {
        $origin = rtrim($source, '/');
        $warehouse = $this->warehouse($store, $warehouseName);
        $categories = Category::query()
            ->where('store_id', $store->id)
            ->whereNotNull('external_id')
            ->pluck('id', 'external_id');

        if ($categories->isEmpty()) {
            throw new RuntimeException('Import categories before products.');
        }

        $urls = $this->productUrls($origin);
        $created = 0;
        $updated = 0;
        $photos = 0;
        $received = 0;
        $skipped = 0;
        $failed = 0;
        $done = 0;
        $total = count($urls);
        $complete = $this->completeExternalIds($store, $warehouse, $stockQuantity, $refreshPhotos);

        foreach (array_chunk($urls, 8) as $chunk) {
            $pending = [];

            foreach ($chunk as $url) {
                $externalId = $this->productId($url);

                if ($externalId !== null && isset($complete[$externalId])) {
                    $skipped++;
                    $done++;
                    $progress !== null && $progress($done, $total);

                    continue;
                }

                $pending[] = $url;
            }

            if ($pending === []) {
                continue;
            }

            $pages = $this->proxy->getMany($pending);

            foreach ($pending as $url) {
                $html = $pages[$url] ?? null;

                if ($html === null) {
                    $failed++;
                    $done++;
                    $progress !== null && $progress($done, $total);

                    continue;
                }

                $node = $this->parseProductPage($url, $html);
                $categoryIds = [];

                foreach ($node['category_external_ids'] as $externalId) {
                    if (! isset($categories[$externalId])) {
                        throw new RuntimeException("Category {$externalId} is missing for product {$node['external_id']}.");
                    }

                    $categoryIds[] = $categories[$externalId];
                }

                $product = Product::query()->firstOrNew([
                    'store_id' => $store->id,
                    'external_id' => $node['external_id'],
                ]);

                $isNew = ! $product->exists;
                $product->fill([
                    'store_id' => $store->id,
                    'external_id' => $node['external_id'],
                    'name' => $node['name'],
                    'description' => $node['description'],
                    'is_active' => true,
                ])->save();

                $product->categories()->sync($categoryIds);
                $isNew ? $created++ : $updated++;

                if ($node['images'] !== [] && ($refreshPhotos || $product->getMedia('photos')->isEmpty())) {
                    $this->storePhotos($product, $node['images'], $refreshPhotos);
                    $photos++;
                }

                if ($this->receiveStock($product, $warehouse, $node['price'], $stockQuantity)) {
                    $received++;
                }

                $done++;
                if ($progress !== null) {
                    $progress($done, $total);
                }
            }
        }

        return [
            'created' => $created,
            'updated' => $updated,
            'photos' => $photos,
            'received' => $received,
            'skipped' => $skipped,
            'failed' => $failed,
            'total' => $total,
            'warehouse_id' => $warehouse->id,
        ];
    }

    /**
     * @param  callable(int, int): void|null  $progress
     * @return array{updated: int, skipped: int, failed: int, total: int}
     */
    public function refreshPhotos(Store $store, string $source, ?callable $progress = null, bool $force = false): array
    {
        $origin = rtrim($source, '/');
        $urlsById = [];

        foreach ($this->productUrls($origin) as $url) {
            $externalId = $this->productId($url);

            if ($externalId !== null) {
                $urlsById[$externalId] = $url;
            }
        }

        $products = Product::query()
            ->with('media')
            ->where('store_id', $store->id)
            ->whereNotNull('external_id')
            ->orderBy('id')
            ->get();

        $updated = 0;
        $skipped = 0;
        $failed = 0;
        $done = 0;
        $total = $products->count();

        foreach ($products->chunk(8) as $chunk) {
            $pending = [];

            foreach ($chunk as $product) {
                if (! $force && $this->photosAreOriginal($product)) {
                    $skipped++;
                    $done++;
                    $progress !== null && $progress($done, $total);

                    continue;
                }

                $url = $urlsById[(string) $product->external_id] ?? null;

                if ($url === null) {
                    $failed++;
                    $done++;
                    $progress !== null && $progress($done, $total);

                    continue;
                }

                $pending[] = [$product, $url];
            }

            if ($pending === []) {
                continue;
            }

            $pages = $this->proxy->getMany(array_column($pending, 1));

            foreach ($pending as [$product, $url]) {
                $html = $pages[$url] ?? null;

                if ($html === null) {
                    $failed++;
                    $done++;
                    $progress !== null && $progress($done, $total);

                    continue;
                }

                $images = $this->images($html, $this->jsonLd($html, 'Product'));

                if ($images === []) {
                    $skipped++;
                    $done++;
                    $progress !== null && $progress($done, $total);

                    continue;
                }

                try {
                    $this->storePhotos($product, $images, true);
                    $updated++;
                } catch (Throwable) {
                    $failed++;
                }

                $done++;
                $progress !== null && $progress($done, $total);
            }
        }

        return [
            'updated' => $updated,
            'skipped' => $skipped,
            'failed' => $failed,
            'total' => $total,
        ];
    }

    /**
     * @return array<string, true>
     */
    private function completeExternalIds(Store $store, Warehouse $warehouse, int $stockQuantity, bool $refreshPhotos): array
    {
        if ($refreshPhotos) {
            return [];
        }

        $ids = Product::query()
            ->where('store_id', $store->id)
            ->whereNotNull('external_id')
            ->whereNotNull('main_media_id')
            ->whereHas('stocks', function ($query) use ($warehouse, $stockQuantity): void {
                $query->where('warehouse_id', $warehouse->id)
                    ->where('quantity', $stockQuantity)
                    ->where('left', $stockQuantity);
            })
            ->pluck('external_id');

        return array_fill_keys($ids->all(), true);
    }

    private function warehouse(Store $store, string $name): Warehouse
    {
        return Warehouse::query()->firstOrCreate(
            [
                'store_id' => $store->id,
                'name' => $name,
            ],
            [
                'address' => 'Дніпро, проспект Дмитра Яворницького, 100',
            ],
        );
    }

    /**
     * @return list<string>
     */
    private function productUrls(string $origin): array
    {
        $index = $this->proxy->get("{$origin}/sitemap.xml");
        preg_match_all('#<loc>(.*?)</loc>#', $index, $matches);

        $sitemaps = array_values(array_filter(
            $matches[1],
            fn (string $url): bool => str_contains($url, 'sitemap_products-'),
        ));

        if ($sitemaps === []) {
            throw new RuntimeException('Prom product sitemap was not found.');
        }

        $urls = [];

        foreach ($sitemaps as $sitemap) {
            $xml = $this->proxy->get($sitemap);
            preg_match_all('#<loc>(.*?)</loc>#', $xml, $productMatches);

            foreach ($productMatches[1] as $url) {
                if (str_contains($url, '/ua/p')) {
                    $urls[] = html_entity_decode($url);
                }
            }
        }

        $urls = array_values(array_unique($urls));

        if ($urls === []) {
            throw new RuntimeException('Prom product sitemap is empty.');
        }

        return $urls;
    }

    /**
     * @return array{external_id: string, name: string, description: ?string, price: string, category_external_ids: list<string>, images: list<string>}
     */
    private function parseProductPage(string $url, string $html): array
    {
        $externalId = $this->productId($url);

        if ($externalId === null) {
            throw new RuntimeException("Cannot parse Prom product id from {$url}.");
        }

        $product = $this->jsonLd($html, 'Product');
        $name = trim(html_entity_decode((string) ($product['name'] ?? '')));

        if ($name === '') {
            $name = $this->heading($html);
        }

        if ($name === '') {
            throw new RuntimeException("Prom product {$externalId} has no name.");
        }

        $price = (string) ($product['offers']['price'] ?? '0');
        $description = isset($product['description'])
            ? trim(html_entity_decode((string) $product['description']))
            : null;

        $categoryIds = [];

        foreach ($this->breadcrumbs($html) as $crumb) {
            $groupId = $this->groupId($crumb);

            if ($groupId !== null) {
                $categoryIds[] = $groupId;
            }
        }

        return [
            'external_id' => $externalId,
            'name' => mb_substr($name, 0, 255),
            'description' => $description !== '' ? $description : null,
            'price' => number_format((float) $price, 2, '.', ''),
            'category_external_ids' => array_values(array_unique($categoryIds)),
            'images' => $this->images($html, $product),
        ];
    }

    /**
     * @param  array<string, mixed>  $product
     * @return list<string>
     */
    private function images(string $html, array $product): array
    {
        $ids = [];

        if (preg_match_all('#data-cspgo-image-id="(\d+)"#', $html, $matches)) {
            $ids = $matches[1];
        }

        $jsonImages = $product['image'] ?? [];
        $jsonImages = is_array($jsonImages) ? $jsonImages : [$jsonImages];

        foreach ($jsonImages as $image) {
            if (is_string($image) && preg_match('#/(\d+)_#', $image, $match) === 1) {
                $ids[] = $match[1];
            }
        }

        if (preg_match('#property="og:image" content="([^"]+)"#', $html, $match) === 1
            && preg_match('#/(\d+)_#', $match[1], $idMatch) === 1) {
            $ids[] = $idMatch[1];
        }

        $urls = [];

        foreach (array_values(array_unique($ids)) as $id) {
            $urls[] = $this->bestImageUrl($html, $id);
        }

        return $urls;
    }

    private function bestImageUrl(string $html, string $id): string
    {
        $original = null;
        $fromThumbnail = null;

        if (preg_match_all('#https://images\.prom\.ua/'.preg_quote($id, '#').'_([^"\'\s>]+)#', $html, $matches)) {
            foreach ($matches[1] as $suffix) {
                $suffix = html_entity_decode($suffix);
                $suffix = explode('?', $suffix, 2)[0];

                if (preg_match('#^w\d+_h\d+_(.+)$#', $suffix, $sized) === 1) {
                    $fromThumbnail ??= $sized[1];

                    continue;
                }

                $original ??= $suffix;
            }
        }

        $filename = $original ?? $fromThumbnail;

        if (is_string($filename) && $filename !== '') {
            return 'https://images.prom.ua/'.$id.'_'.$filename;
        }

        return 'https://images.prom.ua/'.$id.'.jpg';
    }

    /**
     * @return array<string, mixed>
     */
    private function jsonLd(string $html, string $type): array
    {
        if (! preg_match_all('#<script type="application/ld\+json">(.*?)</script>#s', $html, $matches)) {
            return [];
        }

        foreach ($matches[1] as $json) {
            $payload = json_decode(html_entity_decode($json), true);

            if (is_array($payload) && ($payload['@type'] ?? null) === $type) {
                return $payload;
            }
        }

        return [];
    }

    /**
     * @return list<string>
     */
    private function breadcrumbs(string $html): array
    {
        $payload = $this->jsonLd($html, 'BreadcrumbList');
        $ids = [];

        foreach ($payload['itemListElement'] ?? [] as $item) {
            $ids[] = (string) ($item['item']['@id'] ?? '');
        }

        return $ids;
    }

    private function heading(string $html): string
    {
        if (preg_match('#<h1[^>]*>(.*?)</h1>#s', $html, $match) !== 1) {
            return '';
        }

        return trim(html_entity_decode(strip_tags($match[1])));
    }

    private function productId(string $url): ?string
    {
        if (preg_match('#/p(\d+)#', $url, $match) !== 1) {
            return null;
        }

        return $match[1];
    }

    private function groupId(string $url): ?string
    {
        if (preg_match('#/g(\d+)#', $url, $match) !== 1) {
            return null;
        }

        return $match[1];
    }

    /**
     * @param  list<string>  $urls
     */
    private function storePhotos(Product $product, array $urls, bool $refreshPhotos): void
    {
        $files = [];

        try {
            foreach ($urls as $index => $url) {
                try {
                    $response = Http::withHeaders(['User-Agent' => self::USER_AGENT])
                        ->withOptions(['proxy' => null])
                        ->timeout(40)
                        ->retry(2, 400, throw: false)
                        ->get($url);
                } catch (Throwable) {
                    throw new RuntimeException("Failed to download product photo {$url}.");
                }

                if ($response->failed() || $response->body() === '') {
                    throw new RuntimeException("Failed to download product photo {$url}.");
                }

                $extension = pathinfo(parse_url($url, PHP_URL_PATH) ?? '', PATHINFO_EXTENSION) ?: 'jpg';
                $tmp = tempnam(sys_get_temp_dir(), 'prom-prd-');

                if ($tmp === false) {
                    throw new RuntimeException('Cannot create a temporary file for product photo.');
                }

                file_put_contents($tmp, $response->body());
                $files[] = [
                    'path' => $tmp,
                    'filename' => 'prom-'.$product->external_id.'-'.($index + 1).'.'.$extension,
                ];
            }

            if ($refreshPhotos) {
                $product->clearMediaCollection('photos');
            }

            $mainId = null;

            foreach ($files as $file) {
                $media = $product->addMedia($file['path'])
                    ->usingFileName($file['filename'])
                    ->toMediaCollection('photos');

                $mainId ??= $media->id;
            }

            if ($mainId !== null) {
                $product->forceFill(['main_media_id' => $mainId])->save();
            }
        } finally {
            foreach ($files as $file) {
                @unlink($file['path']);
            }
        }
    }

    private function photosAreOriginal(Product $product): bool
    {
        $photos = $product->getMedia('photos');

        if ($photos->isEmpty()) {
            return false;
        }

        foreach ($photos as $photo) {
            if ((int) $photo->size < self::ORIGINAL_MIN_BYTES) {
                return false;
            }
        }

        return true;
    }

    private function receiveStock(Product $product, Warehouse $warehouse, string $price, int $quantity): bool
    {
        $stock = ProductStock::query()->firstOrCreate(
            [
                'product_id' => $product->id,
                'warehouse_id' => $warehouse->id,
                'color' => null,
                'size' => null,
            ],
            [
                'price' => $price,
                'quantity' => 0,
                'sold' => 0,
            ],
        );

        if ($stock->price !== $price) {
            $stock->forceFill(['price' => $price])->save();
        }

        $alreadyReceived = $stock->transactions()
            ->where('type', ProductStockTransactionType::Receiving)
            ->exists();

        if ($alreadyReceived) {
            return false;
        }

        $stock->recordTransaction($quantity, ProductStockTransactionType::Receiving);

        return true;
    }
}
