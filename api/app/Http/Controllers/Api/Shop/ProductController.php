<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Http\Resources\ShopProductResource;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Support\ShopContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);

        $products = $this->catalogQuery($request, $shop)
            ->with(['categories.mainMedia', 'mainMedia', 'media', 'stocks'])
            ->when($this->hasStockFilters($request), function ($query) use ($request): void {
                $query->whereHas('stocks', fn ($query) => $this->applyStockFilters($query, $request));
            })
            ->when($request->string('sort')->toString() === 'price_asc', function ($query): void {
                $query->orderBy(
                    ProductStock::query()
                        ->selectRaw('min(price)')
                        ->whereColumn('product_stocks.product_id', 'products.id')
                );
            })
            ->when($request->string('sort')->toString() === 'price_desc', function ($query): void {
                $query->orderByDesc(
                    ProductStock::query()
                        ->selectRaw('min(price)')
                        ->whereColumn('product_stocks.product_id', 'products.id')
                );
            })
            ->when($request->string('sort')->toString() === 'popular', function ($query): void {
                $query->orderByDesc(
                    ProductStock::query()
                        ->selectRaw('coalesce(sum(sold), 0)')
                        ->whereColumn('product_stocks.product_id', 'products.id')
                );
            })
            ->orderByDesc('id')
            ->paginate($this->perPage($request));

        return response()->json([
            'data' => ShopProductResource::collection($products->getCollection()),
            'current_page' => $products->currentPage(),
            'last_page' => $products->lastPage(),
            'per_page' => $products->perPage(),
            'total' => $products->total(),
        ]);
    }

    /**
     * Available filter values for the current category and search query.
     */
    public function filters(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);

        $stocks = fn () => ProductStock::query()
            ->whereIn('product_id', $this->catalogQuery($request, $shop)->select('products.id'));

        $values = fn (string $column) => $stocks()
            ->whereNotNull($column)
            ->where($column, '!=', '')
            ->distinct()
            ->orderBy($column)
            ->pluck($column);

        $min = $stocks()->min('price');
        $max = $stocks()->max('price');

        return response()->json([
            'colors' => $values('color'),
            'sizes' => $values('size'),
            'price_min' => $min !== null ? number_format((float) $min, 2, '.', '') : null,
            'price_max' => $max !== null ? number_format((float) $max, 2, '.', '') : null,
        ]);
    }

    public function show(Request $request, Product $product): ShopProductResource
    {
        $shop = ShopContext::from($request);

        abort_unless((int) $product->store_id === (int) $shop->store->id && $product->is_active, 404);

        return ShopProductResource::make($product->load(['categories.mainMedia', 'mainMedia', 'media', 'stocks']));
    }

    /**
     * @return HasMany<Product, Store>
     */
    private function catalogQuery(Request $request, ShopContext $shop): HasMany
    {
        return $shop->store->products()
            ->where('is_active', true)
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where(function ($query) use ($q): void {
                    $query->whereLike('name', $q)
                        ->orWhereLike('description', $q);
                });
            })
            ->when($request->filled('category_id'), function ($query) use ($request, $shop): void {
                $categoryIds = $this->categoryIdsIncludingDescendants($shop->store->id, $request->integer('category_id'));
                $query->whereHas('categories', fn ($query) => $query->whereIn('categories.id', $categoryIds));
            });
    }

    private function hasStockFilters(Request $request): bool
    {
        return $request->boolean('in_stock')
            || is_numeric($request->input('price_min'))
            || is_numeric($request->input('price_max'))
            || $this->stringList($request, 'colors') !== []
            || $this->stringList($request, 'sizes') !== [];
    }

    /**
     * All conditions apply to the same stock row, so a match is a variant that really exists.
     */
    private function applyStockFilters(Builder $query, Request $request): void
    {
        $colors = $this->stringList($request, 'colors');
        $sizes = $this->stringList($request, 'sizes');

        $query
            ->when($request->boolean('in_stock'), fn ($query) => $query->where('left', '>', 0))
            ->when(is_numeric($request->input('price_min')), fn ($query) => $query->where('price', '>=', (float) $request->input('price_min')))
            ->when(is_numeric($request->input('price_max')), fn ($query) => $query->where('price', '<=', (float) $request->input('price_max')))
            ->when($colors !== [], fn ($query) => $query->whereIn('color', $colors))
            ->when($sizes !== [], fn ($query) => $query->whereIn('size', $sizes));
    }

    /**
     * @return list<string>
     */
    private function stringList(Request $request, string $key): array
    {
        $values = $request->input($key);

        return is_array($values)
            ? array_values(array_filter($values, fn (mixed $value): bool => is_string($value) && $value !== ''))
            : [];
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 20), 100));
    }

    /**
     * @return list<int>
     */
    private function categoryIdsIncludingDescendants(int $storeId, int $categoryId): array
    {
        $categories = Category::query()
            ->where('store_id', $storeId)
            ->get(['id', 'parent_id']);

        $children = $categories->groupBy(fn (Category $category) => $category->parent_id ?? 0);
        $ids = [];
        $stack = [$categoryId];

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
}
