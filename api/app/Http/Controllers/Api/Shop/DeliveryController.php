<?php

namespace App\Http\Controllers\Api\Shop;

use App\Enums\DeliveryMethod;
use App\Http\Controllers\Controller;
use App\Services\Delivery\DeliveryDirectory;
use App\Support\ShopContext;
use App\Support\StoreDelivery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DeliveryController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $store = ShopContext::from($request)->store->loadMissing(['contact', 'contacts', 'deliverySettings']);

        return response()->json([
            'data' => StoreDelivery::methods($store),
        ]);
    }

    public function cities(Request $request, string $method, DeliveryDirectory $directory): JsonResponse
    {
        $delivery = $this->carrier($request, $method);

        return response()->json([
            'data' => $directory->cities(
                ShopContext::from($request)->store,
                $delivery,
                trim($request->string('q')->toString()),
            ),
        ]);
    }

    public function points(Request $request, string $method, DeliveryDirectory $directory): JsonResponse
    {
        $delivery = $this->carrier($request, $method);

        return response()->json([
            'data' => $directory->points(
                ShopContext::from($request)->store,
                $delivery,
                trim($request->string('city_ref')->toString()),
                trim($request->string('q')->toString()),
            ),
        ]);
    }

    private function carrier(Request $request, string $method): DeliveryMethod
    {
        $delivery = DeliveryMethod::tryFrom($method);

        abort_unless(
            $delivery instanceof DeliveryMethod
            && $delivery->isCarrier()
            && StoreDelivery::enabled(ShopContext::from($request)->store, $delivery),
            404,
        );

        return $delivery;
    }
}
