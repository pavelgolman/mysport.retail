<?php

namespace App\Support;

use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HomeBlocks
{
    public const HERO = 'hero';

    public const FEATURED = 'featured';

    public const NEW_IN = 'new_in';

    public const FOR_YOU = 'for_you';

    public const POPULAR = 'popular';

    public const DEALS = 'deals';

    public const APP_NEW = 'app_new';

    public const APP_POPULAR = 'app_popular';

    /**
     * @return list<string>
     */
    public static function keysForTheme(string $theme): array
    {
        $theme = ShopThemes::resolve($theme);

        $site = match ($theme) {
            'premium' => [self::HERO, self::NEW_IN, self::FOR_YOU],
            'hanne' => [self::FEATURED, self::POPULAR, self::DEALS],
            default => [self::POPULAR, self::DEALS],
        };

        return [...$site, self::APP_NEW, self::APP_POPULAR];
    }

    public static function limit(string $key): int
    {
        return match ($key) {
            self::HERO => 3,
            self::FEATURED, self::FOR_YOU => 8,
            self::NEW_IN => 12,
            self::POPULAR => 20,
            self::DEALS => 4,
            self::APP_NEW => 16,
            self::APP_POPULAR => 10,
            default => 20,
        };
    }

    /**
     * @param  array<string, mixed>|null  $stored
     * @return array<string, list<int>>
     */
    public static function sanitize(?array $stored, string $theme): array
    {
        $clean = [];

        foreach (self::keysForTheme($theme) as $key) {
            $clean[$key] = self::ids($stored[$key] ?? []);
        }

        return $clean;
    }

    /**
     * @return array<string, list<int>>
     */
    public static function stored(Store $store): array
    {
        $raw = $store->home_blocks;

        return self::sanitize(is_array($raw) ? $raw : [], ShopThemes::resolve($store->theme));
    }

    /**
     * Resolved storefront products: curated list when set, otherwise the current automatic query.
     *
     * @return array<string, Collection<int, Product>>
     */
    public static function resolve(Store $store): array
    {
        $theme = ShopThemes::resolve($store->theme);
        $stored = self::stored($store);
        $resolved = [];

        if (in_array(self::NEW_IN, self::keysForTheme($theme), true)) {
            $resolved[self::NEW_IN] = self::configuredOrFallback($store, $stored[self::NEW_IN], self::newest($store, self::limit(self::NEW_IN)));
        }

        if (in_array(self::HERO, self::keysForTheme($theme), true)) {
            $fallback = $resolved[self::NEW_IN]->take(self::limit(self::HERO))->values();
            $resolved[self::HERO] = self::configuredOrFallback($store, $stored[self::HERO], $fallback);
        }

        if (in_array(self::FOR_YOU, self::keysForTheme($theme), true)) {
            $resolved[self::FOR_YOU] = self::configuredOrFallback(
                $store,
                $stored[self::FOR_YOU],
                self::byPriceDesc($store, self::limit(self::FOR_YOU)),
            );
        }

        if (in_array(self::FEATURED, self::keysForTheme($theme), true)) {
            $resolved[self::FEATURED] = self::configuredOrFallback(
                $store,
                $stored[self::FEATURED],
                self::newest($store, self::limit(self::FEATURED)),
            );
        }

        if (in_array(self::POPULAR, self::keysForTheme($theme), true)) {
            $resolved[self::POPULAR] = self::configuredOrFallback(
                $store,
                $stored[self::POPULAR],
                self::newest($store, self::limit(self::POPULAR)),
            );
        }

        if (in_array(self::DEALS, self::keysForTheme($theme), true)) {
            $fallback = ($resolved[self::POPULAR] ?? new Collection)->take(self::limit(self::DEALS))->values();
            $resolved[self::DEALS] = self::configuredOrFallback($store, $stored[self::DEALS], $fallback);
        }

        $resolved[self::APP_NEW] = self::configuredOrFallback(
            $store,
            $stored[self::APP_NEW],
            self::newest($store, self::limit(self::APP_NEW)),
        );
        $resolved[self::APP_POPULAR] = self::configuredOrFallback(
            $store,
            $stored[self::APP_POPULAR],
            self::popularInStock($store, self::limit(self::APP_POPULAR)),
        );

        return $resolved;
    }

    /**
     * @param  list<int>  $ids
     * @return Collection<int, Product>
     */
    public static function merchantProducts(Store $store, array $ids): Collection
    {
        if ($ids === []) {
            return new Collection;
        }

        $products = $store->products()
            ->with(['categories', 'mainMedia', 'media'])
            ->whereIn('id', $ids)
            ->get()
            ->keyBy('id');

        return new Collection(
            collect($ids)
                ->map(fn (int $id) => $products->get($id))
                ->filter()
                ->values()
                ->all(),
        );
    }

    /**
     * @return list<int>
     */
    public static function ids(mixed $value): array
    {
        if (! is_array($value)) {
            return [];
        }

        $ids = [];

        foreach ($value as $id) {
            if (! is_numeric($id)) {
                continue;
            }

            $id = (int) $id;

            if ($id > 0 && ! in_array($id, $ids, true)) {
                $ids[] = $id;
            }
        }

        return $ids;
    }

    /**
     * @param  list<int>  $ids
     * @param  Collection<int, Product>  $fallback
     * @return Collection<int, Product>
     */
    private static function configuredOrFallback(Store $store, array $ids, Collection $fallback): Collection
    {
        if ($ids === []) {
            return $fallback->values();
        }

        $selected = self::shopProducts($store, $ids);

        return $selected->isEmpty() ? $fallback->values() : $selected;
    }

    /**
     * @param  list<int>  $ids
     * @return Collection<int, Product>
     */
    private static function shopProducts(Store $store, array $ids): Collection
    {
        $products = self::catalog($store)
            ->whereIn('id', $ids)
            ->get()
            ->keyBy('id');

        return new Collection(
            collect($ids)
                ->map(fn (int $id) => $products->get($id))
                ->filter()
                ->values()
                ->all(),
        );
    }

    /**
     * @return Collection<int, Product>
     */
    private static function newest(Store $store, int $limit): Collection
    {
        return self::catalog($store)
            ->orderByDesc('id')
            ->limit($limit)
            ->get();
    }

    /**
     * @return Collection<int, Product>
     */
    private static function byPriceDesc(Store $store, int $limit): Collection
    {
        return self::catalog($store)
            ->orderByDesc(
                ProductStock::query()
                    ->selectRaw('min(price)')
                    ->whereColumn('product_stocks.product_id', 'products.id')
            )
            ->orderByDesc('id')
            ->limit($limit)
            ->get();
    }

    /**
     * @return Collection<int, Product>
     */
    private static function popularInStock(Store $store, int $limit): Collection
    {
        return self::catalog($store)
            ->whereHas('stocks', fn ($query) => $query->where('left', '>', 0))
            ->orderByDesc(
                ProductStock::query()
                    ->selectRaw('coalesce(sum(sold), 0)')
                    ->whereColumn('product_stocks.product_id', 'products.id')
            )
            ->orderByDesc('id')
            ->limit($limit)
            ->get();
    }

    /**
     * @return HasMany<Product, Store>
     */
    private static function catalog(Store $store): HasMany
    {
        return $store->products()
            ->where('is_active', true)
            ->with(['categories.mainMedia', 'mainMedia', 'media', 'stocks']);
    }
}
