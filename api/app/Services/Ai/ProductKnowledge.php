<?php

namespace App\Services\Ai;

use App\Models\Category;
use App\Models\MerchantAiSettings;
use App\Models\Product;
use App\Models\ProductEmbedding;
use App\Models\Store;
use App\Support\MediaThumb;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class ProductKnowledge
{
    public function document(Product $product): string
    {
        $product->loadMissing(['categories', 'stocks']);

        $prices = $product->stocks->pluck('price')->filter(fn ($price) => $price !== null);
        $left = (int) $product->stocks->sum('left');
        $colors = $product->stocks->pluck('color')->filter()->unique()->values();
        $sizes = $product->stocks->pluck('size')->filter()->unique()->values();
        $categories = $product->categories->pluck('name')->filter()->unique()->values();

        $lines = [
            'Назва: '.$product->name,
            'Опис: '.trim(strip_tags((string) $product->description)),
            'Категорії: '.$categories->implode(', '),
            'Ціна від: '.($prices->isNotEmpty() ? number_format((float) $prices->min(), 2, '.', '') : 'немає'),
            'Залишок: '.$left,
            'В наявності: '.($left > 0 ? 'так' : 'ні'),
            'Кольори: '.$colors->implode(', '),
            'Розміри: '.$sizes->implode(', '),
        ];

        return implode("\n", $lines);
    }

    /**
     * @return array<string, mixed>
     */
    public function summary(Product $product): array
    {
        $product->loadMissing(['categories', 'stocks', 'mainMedia']);

        $available = $product->stocks->filter(fn ($stock) => (int) $stock->left > 0);
        $priceSource = $available->isNotEmpty() ? $available : $product->stocks;
        $price = $priceSource->min('price');
        $left = (int) $product->stocks->sum('left');

        return [
            'id' => $product->id,
            'name' => $product->name,
            'description' => Str::limit(trim(strip_tags((string) $product->description)), 400),
            'categories' => $product->categories->pluck('name')->values()->all(),
            'price' => $price !== null ? number_format((float) $price, 2, '.', '') : null,
            'left' => $left,
            'in_stock' => $left > 0,
            'variants' => $product->stocks->map(fn ($stock) => [
                'color' => $stock->color,
                'size' => $stock->size,
                'price' => number_format((float) $stock->price, 2, '.', ''),
                'left' => (int) $stock->left,
            ])->values()->all(),
            'image_url' => MediaThumb::url($product->mainMedia),
        ];
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return list<array<string, mixed>>
     */
    public function search(Store $store, MerchantAiSettings $settings, array $filters): array
    {
        $query = $this->normalizeQuery((string) ($filters['query'] ?? ''));
        $limit = (int) config('ai.search_limit', 8);
        $ids = [];

        if ($query !== '') {
            $ids = $this->keywordIds($store, $query, $limit);

            $ids = $this->mergeIds($ids, $this->vectorIds($store, $settings, $query, $limit), $limit);
        }

        $products = $store->products()
            ->where('is_active', true)
            ->with(['categories', 'stocks', 'mainMedia'])
            ->when($ids !== [], fn ($builder) => $builder->whereIn('id', $ids))
            ->when($ids === [] && $query === '', fn ($builder) => $builder->orderByDesc('id'))
            ->when(($filters['in_stock'] ?? false) === true, function ($builder): void {
                $builder->whereHas('stocks', fn ($stocks) => $stocks->where('left', '>', 0));
            })
            ->when(is_numeric($filters['price_min'] ?? null), function ($builder) use ($filters): void {
                $builder->whereHas('stocks', fn ($stocks) => $stocks->where('price', '>=', (float) $filters['price_min']));
            })
            ->when(is_numeric($filters['price_max'] ?? null), function ($builder) use ($filters): void {
                $builder->whereHas('stocks', fn ($stocks) => $stocks->where('price', '<=', (float) $filters['price_max']));
            })
            ->when(filled($filters['category'] ?? null), function ($builder) use ($filters, $store): void {
                $categoryIds = $this->categoryIdsByName($store, (string) $filters['category']);
                $builder->whereHas('categories', fn ($categories) => $categories->whereIn('categories.id', $categoryIds ?: [0]));
            })
            ->limit($limit)
            ->get();

        if ($ids !== []) {
            $products = $products->sortBy(fn (Product $product) => array_search($product->id, $ids, true))->values();
        }

        return $products->map(fn (Product $product) => $this->summary($product))->all();
    }

    /**
     * @return array<string, mixed>|null
     */
    public function product(Store $store, int $productId): ?array
    {
        $product = $store->products()
            ->where('is_active', true)
            ->with(['categories', 'stocks', 'mainMedia'])
            ->find($productId);

        return $product instanceof Product ? $this->summary($product) : null;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function keywordSearch(Store $store, string $query): array
    {
        $query = $this->normalizeQuery($query);

        if ($query === '') {
            return [];
        }

        $ids = $this->keywordIds($store, $query, (int) config('ai.search_limit', 8));

        if ($ids === []) {
            return [];
        }

        return $store->products()
            ->where('is_active', true)
            ->with(['categories', 'stocks', 'mainMedia'])
            ->whereIn('id', $ids)
            ->get()
            ->sortBy(fn (Product $product) => array_search($product->id, $ids, true))
            ->values()
            ->map(fn (Product $product) => $this->summary($product))
            ->all();
    }

    /**
     * @return list<array{id: int, name: string, parent_id: int|null}>
     */
    public function categories(Store $store): array
    {
        return $store->categories()
            ->orderBy('name')
            ->get(['id', 'name', 'parent_id'])
            ->map(fn (Category $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'parent_id' => $category->parent_id,
            ])
            ->all();
    }

    public function indexProduct(Product $product, MerchantAiSettings $settings): void
    {
        if (! $product->is_active) {
            ProductEmbedding::query()->where('product_id', $product->id)->delete();

            return;
        }

        $document = $this->document($product);
        $hash = hash('sha256', $document);
        $model = $this->embeddingModel($settings);
        $existing = ProductEmbedding::query()->where('product_id', $product->id)->first();

        if ($existing instanceof ProductEmbedding && $existing->content_hash === $hash && $existing->model === $model) {
            return;
        }

        $vector = $this->embed($settings, $document);

        if ($vector === []) {
            return;
        }

        $product->loadMissing('store');

        ProductEmbedding::query()->updateOrCreate(
            ['product_id' => $product->id],
            [
                'store_id' => $product->store_id,
                'merchant_id' => $product->store->merchant_id,
                'model' => $model,
                'content_hash' => $hash,
                'embedding' => $vector,
            ],
        );
    }

    /**
     * @return array{indexed: int, skipped: int, products: int}
     */
    public function indexStore(Store $store, MerchantAiSettings $settings): array
    {
        $indexed = 0;
        $skipped = 0;
        $productsCount = 0;
        $productIds = [];
        $model = $this->embeddingModel($settings);
        $existing = ProductEmbedding::query()
            ->where('store_id', $store->id)
            ->get(['product_id', 'content_hash', 'model'])
            ->keyBy('product_id');

        $store->products()
            ->with(['categories', 'stocks', 'store'])
            ->orderBy('id')
            ->chunkById(50, function ($products) use ($store, $settings, $model, $existing, &$indexed, &$skipped, &$productsCount, &$productIds): void {
                $productsCount += $products->count();
                $inactiveIds = [];
                $pending = [];

                foreach ($products as $product) {
                    $productIds[] = $product->id;

                    if (! $product->is_active) {
                        $inactiveIds[] = $product->id;
                        $skipped++;

                        continue;
                    }

                    $document = $this->document($product);
                    $hash = hash('sha256', $document);
                    $current = $existing->get($product->id);

                    if ($current instanceof ProductEmbedding && $current->content_hash === $hash && $current->model === $model) {
                        $skipped++;

                        continue;
                    }

                    $pending[] = [
                        'product_id' => $product->id,
                        'document' => $document,
                        'hash' => $hash,
                    ];
                }

                if ($inactiveIds !== []) {
                    ProductEmbedding::query()->whereIn('product_id', $inactiveIds)->delete();
                }

                if ($pending === []) {
                    return;
                }

                $vectors = $this->embedMany($settings, array_column($pending, 'document'));
                $now = now();
                $rows = [];

                foreach ($pending as $offset => $item) {
                    $vector = $vectors[$offset] ?? [];

                    if ($vector === []) {
                        $skipped++;

                        continue;
                    }

                    $rows[] = [
                        'product_id' => $item['product_id'],
                        'store_id' => $store->id,
                        'merchant_id' => $store->merchant_id,
                        'model' => $model,
                        'content_hash' => $item['hash'],
                        'embedding' => json_encode($vector),
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                    $indexed++;
                }

                if ($rows !== []) {
                    ProductEmbedding::query()->upsert(
                        $rows,
                        ['product_id'],
                        ['store_id', 'merchant_id', 'model', 'content_hash', 'embedding', 'updated_at'],
                    );
                }
            });

        $orphans = ProductEmbedding::query()->where('store_id', $store->id);

        if ($productIds !== []) {
            $orphans->whereNotIn('product_id', $productIds);
        }

        $orphans->delete();

        return [
            'indexed' => $indexed,
            'skipped' => $skipped,
            'products' => $productsCount,
        ];
    }

    /**
     * @return list<int>
     */
    private function normalizeQuery(string $query): string
    {
        $query = preg_replace('/[^\p{L}\p{N}\s\-]+/u', ' ', $query) ?? $query;
        $query = preg_replace('/\s+/u', ' ', $query) ?? $query;

        return trim($query);
    }

    private function keywordIds(Store $store, string $query, int $limit): array
    {
        $needle = mb_strtolower($this->normalizeQuery($query));

        if ($needle === '') {
            return [];
        }

        return $store->products()
            ->where('is_active', true)
            ->get(['id', 'name', 'description'])
            ->filter(function (Product $product) use ($needle): bool {
                $haystack = mb_strtolower($product->name.' '.strip_tags((string) $product->description));

                return str_contains($haystack, $needle);
            })
            ->take($limit)
            ->pluck('id')
            ->all();
    }

    /**
     * @return list<int>
     */
    private function vectorIds(Store $store, MerchantAiSettings $settings, string $query, int $limit): array
    {
        try {
            $needle = $this->embed($settings, $query);
        } catch (\Throwable) {
            return [];
        }

        if ($needle === []) {
            return [];
        }

        $model = $this->embeddingModel($settings);

        $scored = ProductEmbedding::query()
            ->where('store_id', $store->id)
            ->where('model', $model)
            ->get(['product_id', 'embedding'])
            ->map(function (ProductEmbedding $row) use ($needle): array {
                $embedding = is_array($row->embedding) ? $row->embedding : [];

                return [
                    'product_id' => $row->product_id,
                    'score' => $this->cosine($needle, $embedding),
                ];
            })
            ->filter(fn (array $row): bool => $row['score'] >= ($settings->canEmbed() ? 0.25 : 0.12))
            ->sortByDesc('score')
            ->take($limit);

        return $scored->pluck('product_id')->map(fn ($id) => (int) $id)->all();
    }

    /**
     * @param  list<int>  $primary
     * @param  list<int>  $secondary
     * @return list<int>
     */
    private function mergeIds(array $primary, array $secondary, int $limit): array
    {
        return Collection::make($primary)
            ->merge($secondary)
            ->unique()
            ->take($limit)
            ->values()
            ->all();
    }

    /**
     * @param  list<float|int>  $left
     * @param  list<float|int>  $right
     */
    public function cosine(array $left, array $right): float
    {
        $length = min(count($left), count($right));
        $dot = 0.0;
        $leftNorm = 0.0;
        $rightNorm = 0.0;

        for ($i = 0; $i < $length; $i++) {
            $a = (float) $left[$i];
            $b = (float) $right[$i];
            $dot += $a * $b;
            $leftNorm += $a * $a;
            $rightNorm += $b * $b;
        }

        if ($leftNorm == 0.0 || $rightNorm == 0.0) {
            return 0.0;
        }

        return $dot / (sqrt($leftNorm) * sqrt($rightNorm));
    }

    /**
     * @return list<int>
     */
    private function categoryIdsByName(Store $store, string $name): array
    {
        $match = $store->categories()
            ->whereLike('name', '%'.$name.'%')
            ->first();

        if (! $match instanceof Category) {
            return [];
        }

        $categories = $store->categories()->get(['id', 'parent_id']);
        $children = $categories->groupBy(fn (Category $category) => $category->parent_id ?? 0);
        $ids = [];
        $stack = [$match->id];

        while ($stack !== []) {
            $id = array_pop($stack);

            if (in_array($id, $ids, true)) {
                continue;
            }

            $ids[] = $id;

            foreach ($children->get($id, []) as $child) {
                $stack[] = $child->id;
            }
        }

        return $ids;
    }

    public function embeddingModel(MerchantAiSettings $settings): string
    {
        return $settings->canEmbed()
            ? (string) config('ai.embedding_model')
            : LocalEmbedder::MODEL;
    }

    /**
     * @return list<float>
     */
    private function embed(MerchantAiSettings $settings, string $text): array
    {
        return $this->embedMany($settings, [$text])[0] ?? [];
    }

    /**
     * @param  list<string>  $texts
     * @return list<list<float>>
     */
    private function embedMany(MerchantAiSettings $settings, array $texts): array
    {
        if ($texts === []) {
            return [];
        }

        if ($settings->canEmbed()) {
            $vectors = [];

            foreach (array_chunk($texts, 64) as $chunk) {
                $vectors = array_merge(
                    $vectors,
                    $this->embedder($settings)->embed($chunk, (string) config('ai.embedding_model')),
                );
            }

            return $vectors;
        }

        $local = new LocalEmbedder;

        return array_map(fn (string $text): array => $local->embed($text), $texts);
    }

    private function embedder(MerchantAiSettings $settings): OpenAiClient
    {
        return new OpenAiClient((string) $settings->embeddingApiKey(), (string) config('ai.embedding_model'));
    }
}
