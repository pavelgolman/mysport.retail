<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Http\Resources\ShopProductResource;
use App\Models\Product;
use App\Models\ProductStock;
use App\Support\ShopContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);

        $products = $shop->store->products()
            ->where('is_active', true)
            ->with(['categories.mainMedia', 'mainMedia', 'media', 'stocks'])
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where(function ($query) use ($q): void {
                    $query->where('name', 'like', $q)
                        ->orWhere('description', 'like', $q);
                });
            })
            ->when($request->filled('category_id'), function ($query) use ($request): void {
                $query->whereHas('categories', fn ($query) => $query->whereKey($request->integer('category_id')));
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
            ->when(! in_array($request->string('sort')->toString(), ['price_asc', 'price_desc'], true), fn ($query) => $query->orderByDesc('id'))
            ->paginate($this->perPage($request));

        return response()->json([
            'data' => ShopProductResource::collection($products->getCollection()),
            'current_page' => $products->currentPage(),
            'last_page' => $products->lastPage(),
            'per_page' => $products->perPage(),
            'total' => $products->total(),
        ]);
    }

    public function show(Request $request, Product $product): ShopProductResource
    {
        $shop = ShopContext::from($request);

        abort_unless((int) $product->store_id === (int) $shop->store->id && $product->is_active, 404);

        return ShopProductResource::make($product->load(['categories.mainMedia', 'mainMedia', 'media', 'stocks']));
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 20), 100));
    }
}
