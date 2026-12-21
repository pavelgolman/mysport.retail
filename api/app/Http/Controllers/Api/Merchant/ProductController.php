<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreProductRequest;
use App\Http\Requests\Merchant\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function index(Request $request, Store $store): JsonResponse
    {
        MerchantStore::authorize($store);

        $products = $store->products()
            ->with(['categories', 'mainMedia', 'media'])
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where(function ($query) use ($q): void {
                    $query->where('name', 'like', $q)
                        ->orWhere('description', 'like', $q);
                });
            })
            ->when($request->filled('is_active'), fn ($query) => $query->where('is_active', $request->boolean('is_active')))
            ->orderBy('id')
            ->paginate($this->perPage($request));

        return response()->json([
            'data' => ProductResource::collection($products->getCollection()),
            'current_page' => $products->currentPage(),
            'last_page' => $products->lastPage(),
            'per_page' => $products->perPage(),
            'total' => $products->total(),
        ]);
    }

    public function store(StoreProductRequest $request, Store $store): JsonResponse
    {
        $product = DB::transaction(function () use ($request, $store): Product {
            $product = $store->products()->create([
                ...$request->safe()->only(['name', 'description']),
                'is_active' => $request->boolean('is_active', true),
            ]);
            $product->categories()->sync($request->validated('category_ids', []));

            return $product;
        });

        return ProductResource::make($product->load(['categories', 'mainMedia', 'media']))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Store $store, Product $product): ProductResource
    {
        MerchantStore::authorizeOwned($store, $product);

        return ProductResource::make($product->load(['categories', 'mainMedia', 'media']));
    }

    public function update(UpdateProductRequest $request, Store $store, Product $product): ProductResource
    {
        DB::transaction(function () use ($request, $product): void {
            $product->update([
                ...$request->safe()->only(['name', 'description', 'main_media_id']),
                'is_active' => $request->boolean('is_active', $product->is_active),
            ]);

            if ($request->exists('category_ids')) {
                $product->categories()->sync($request->validated('category_ids', []));
            }
        });

        return ProductResource::make($product->refresh()->load(['categories', 'mainMedia', 'media']));
    }

    public function destroy(Store $store, Product $product): JsonResponse|Response
    {
        MerchantStore::authorizeOwned($store, $product);

        if ($product->stocks()->exists()) {
            return response()->json([
                'message' => 'Product has stock records and cannot be deleted.',
            ], 422);
        }

        $product->clearMediaCollection('photos');
        $product->delete();

        return response()->noContent();
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 15), 100));
    }
}
