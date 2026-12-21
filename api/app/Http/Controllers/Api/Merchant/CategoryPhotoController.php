<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Api\Merchant\Concerns\ManagesStorePhotos;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StorePhotoRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class CategoryPhotoController extends Controller
{
    use ManagesStorePhotos;

    public function store(StorePhotoRequest $request, Store $store, Category $category): JsonResponse
    {
        MerchantStore::authorizeOwned($store, $category);

        $this->addPhoto($category, $request->file('photo'));

        return CategoryResource::make($category->refresh()->load(['parent', 'mainMedia', 'media']))
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(Store $store, Category $category, int $photo): JsonResponse|Response
    {
        MerchantStore::authorizeOwned($store, $category);

        $this->deletePhoto($category, $photo);

        return CategoryResource::make($category->refresh()->load(['parent', 'mainMedia', 'media']));
    }
}
