<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreLogoRequest;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use Illuminate\Http\JsonResponse;

class StoreLogoController extends Controller
{
    public function store(StoreLogoRequest $request, Store $store): JsonResponse
    {
        $store->addMedia($request->file('logo'))->toMediaCollection('logo');

        return StoreResource::make($store->refresh()->load(['merchant.media', 'media', 'contact', 'deliverySettings']))
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(Store $store): StoreResource
    {
        $store->clearMediaCollection('logo');

        return StoreResource::make($store->refresh()->load(['merchant.media', 'media', 'contact', 'deliverySettings']));
    }
}
