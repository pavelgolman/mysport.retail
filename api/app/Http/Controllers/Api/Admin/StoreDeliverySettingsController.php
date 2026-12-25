<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateStoreDeliverySettingsRequest;
use App\Http\Resources\StoreResource;
use App\Models\Store;

class StoreDeliverySettingsController extends Controller
{
    public function update(UpdateStoreDeliverySettingsRequest $request, Store $store): StoreResource
    {
        $store->saveDeliverySettings($request->validated());

        return StoreResource::make($store->refresh()->load(['merchant.media', 'media', 'contact', 'deliverySettings']));
    }
}
