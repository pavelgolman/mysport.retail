<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Http\Resources\ShopProductResource;
use App\Models\CompareItem;
use App\Models\Product;
use App\Support\ShopContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

class CompareController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);

        $products = Product::query()
            ->where('store_id', $shop->store->id)
            ->where('is_active', true)
            ->whereIn('id', $shop->customer->compareItems()->pluck('product_id'))
            ->with(['categories.mainMedia', 'mainMedia', 'media', 'stocks'])
            ->get();

        return response()->json([
            'count' => $products->count(),
            'data' => ShopProductResource::collection($products),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);
        $product = Product::query()
            ->where('store_id', $shop->store->id)
            ->where('is_active', true)
            ->findOrFail($request->integer('product_id'));

        $exists = $shop->customer->compareItems()->where('product_id', $product->id)->exists();

        if (! $exists && $shop->customer->compareItems()->count() >= 4) {
            throw ValidationException::withMessages([
                'product_id' => ['Compare list can contain up to 4 products.'],
            ]);
        }

        CompareItem::query()->firstOrCreate([
            'customer_id' => $shop->customer->id,
            'product_id' => $product->id,
        ]);

        return $this->index($request)->setStatusCode(201);
    }

    public function destroy(Request $request, Product $product): JsonResponse|Response
    {
        $shop = ShopContext::from($request);
        abort_unless((int) $product->store_id === (int) $shop->store->id, 404);

        $shop->customer->compareItems()->where('product_id', $product->id)->delete();

        return $this->index($request);
    }
}
