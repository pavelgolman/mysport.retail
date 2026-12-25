<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\UpdateOrderRequest;
use App\Http\Resources\MerchantOrderResource;
use App\Models\Order;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $merchantId = MerchantStore::merchantId();
        $storeId = $request->filled('store_id') ? $request->integer('store_id') : null;

        if ($storeId !== null) {
            MerchantStore::authorize(Store::query()->findOrFail($storeId));
        }

        $orders = Order::query()
            ->with(['store', 'customer', 'delivery'])
            ->where('merchant_id', $merchantId)
            ->when($storeId !== null, fn ($query) => $query->where('store_id', $storeId))
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')->toString()))
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where(function ($query) use ($q): void {
                    $query->where('name', 'like', $q)
                        ->orWhere('email', 'like', $q)
                        ->orWhere('phone', 'like', $q);
                });
            })
            ->latest('id')
            ->paginate($this->perPage($request));

        return response()->json([
            'data' => MerchantOrderResource::collection($orders->getCollection()),
            'current_page' => $orders->currentPage(),
            'last_page' => $orders->lastPage(),
            'per_page' => $orders->perPage(),
            'total' => $orders->total(),
        ]);
    }

    public function show(Order $order): MerchantOrderResource
    {
        abort_unless($order->merchant_id === MerchantStore::merchantId(), 404);

        return MerchantOrderResource::make($order->load(['store', 'customer', 'items', 'delivery']));
    }

    public function update(UpdateOrderRequest $request, Order $order): MerchantOrderResource
    {
        abort_unless($order->merchant_id === MerchantStore::merchantId(), 404);

        $order->update([
            'status' => $request->validated('status'),
        ]);

        return MerchantOrderResource::make($order->refresh()->load(['store', 'customer', 'items', 'delivery']));
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 15), 100));
    }
}
