<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Api\Merchant\Concerns\ManagesStorePhotos;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StorePhotoRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class ProductPhotoController extends Controller
{
    use ManagesStorePhotos;

    public function store(StorePhotoRequest $request, Store $store, Product $product): JsonResponse
    {
        MerchantStore::authorizeOwned($store, $product);

        $this->addPhoto($product, $request->file('photo'));

        return ProductResource::make($product->refresh()->load(['categories', 'mainMedia', 'media']))
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(Store $store, Product $product, int $photo): JsonResponse|Response
    {
        MerchantStore::authorizeOwned($store, $product);

        $this->deletePhoto($product, $photo);

        return ProductResource::make($product->refresh()->load(['categories', 'mainMedia', 'media']));
    }
}
