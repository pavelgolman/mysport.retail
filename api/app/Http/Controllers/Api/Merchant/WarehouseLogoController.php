<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreLogoRequest;
use App\Http\Resources\WarehouseResource;
use App\Models\Store;
use App\Models\Warehouse;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;

class WarehouseLogoController extends Controller
{
    public function store(StoreLogoRequest $request, Store $store, Warehouse $warehouse): JsonResponse
    {
        MerchantStore::authorizeOwned($store, $warehouse);

        $warehouse->addMedia($request->file('logo'))->toMediaCollection('logo');

        return WarehouseResource::make($warehouse->refresh()->load('media'))
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(Store $store, Warehouse $warehouse): WarehouseResource
    {
        MerchantStore::authorizeOwned($store, $warehouse);

        $warehouse->clearMediaCollection('logo');

        return WarehouseResource::make($warehouse->refresh()->load('media'));
    }
}
