<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreLogoRequest;
use App\Http\Resources\MerchantResource;
use App\Models\Merchant;
use Illuminate\Http\JsonResponse;

class MerchantLogoController extends Controller
{
    public function store(StoreLogoRequest $request, Merchant $merchant): JsonResponse
    {
        $merchant->addMedia($request->file('logo'))->toMediaCollection('logo');

        return MerchantResource::make($merchant->refresh()->load(['settings', 'media']))
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(Merchant $merchant): MerchantResource
    {
        $merchant->clearMediaCollection('logo');

        return MerchantResource::make($merchant->refresh()->load(['settings', 'media']));
    }
}
