<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Http\Resources\ShopOrderResource;
use App\Models\Order;
use App\Support\ShopContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    private const RELATIONS = ['items.product.mainMedia', 'items.product.media', 'items.stock', 'delivery'];

    public function index(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);

        $orders = Order::query()
            ->with(self::RELATIONS)
            ->where('customer_id', $shop->customer->id)
            ->where('store_id', $shop->store->id)
            ->latest('id')
            ->paginate(max(1, min($request->integer('limit', 20), 100)));

        return response()->json([
            'data' => ShopOrderResource::collection($orders->getCollection()),
            'current_page' => $orders->currentPage(),
            'last_page' => $orders->lastPage(),
            'per_page' => $orders->perPage(),
            'total' => $orders->total(),
        ]);
    }

    public function show(Request $request, Order $order): ShopOrderResource
    {
        $shop = ShopContext::from($request);

        abort_unless(
            (int) $order->customer_id === (int) $shop->customer->id && (int) $order->store_id === (int) $shop->store->id,
            404,
        );

        return ShopOrderResource::make($order->load(self::RELATIONS));
    }
}
