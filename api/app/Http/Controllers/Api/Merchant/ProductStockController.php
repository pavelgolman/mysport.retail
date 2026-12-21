<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreProductStockRequest;
use App\Http\Requests\Merchant\UpdateProductStockRequest;
use App\Http\Resources\ProductStockResource;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class ProductStockController extends Controller
{
    public function index(Store $store, Product $product): JsonResponse
    {
        MerchantStore::authorizeOwned($store, $product);

        $stocks = $product->stocks()
            ->with('warehouse')
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => ProductStockResource::collection($stocks),
        ]);
    }

    public function store(StoreProductStockRequest $request, Store $store, Product $product): JsonResponse
    {
        $stock = $product->stocks()->create($request->safe()->only([
            'warehouse_id',
            'color',
            'size',
            'price',
            'quantity',
            'sold',
        ]));

        return ProductStockResource::make($stock->load('warehouse'))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Store $store, Product $product, ProductStock $stock): ProductStockResource
    {
        $this->authorizeStock($store, $product, $stock);

        return ProductStockResource::make($stock->load('warehouse'));
    }

    public function update(UpdateProductStockRequest $request, Store $store, Product $product, ProductStock $stock): ProductStockResource
    {
        $stock->update($request->safe()->only([
            'warehouse_id',
            'color',
            'size',
            'price',
            'quantity',
            'sold',
        ]));

        return ProductStockResource::make($stock->refresh()->load('warehouse'));
    }

    public function destroy(Store $store, Product $product, ProductStock $stock): Response
    {
        $this->authorizeStock($store, $product, $stock);

        $stock->delete();

        return response()->noContent();
    }

    private function authorizeStock(Store $store, Product $product, ProductStock $stock): void
    {
        MerchantStore::authorizeOwned($store, $product);
        abort_unless((int) $stock->product_id === (int) $product->id, 404);
    }
}
