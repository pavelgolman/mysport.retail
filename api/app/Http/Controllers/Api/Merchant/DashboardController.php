<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $merchantId = MerchantStore::merchantId();
        $storeId = $request->filled('store_id') ? $request->integer('store_id') : null;

        if ($storeId !== null) {
            $store = Store::query()->findOrFail($storeId);
            MerchantStore::authorize($store);
        }

        $storeIds = Store::query()
            ->where('merchant_id', $merchantId)
            ->when($storeId !== null, fn ($query) => $query->where('id', $storeId))
            ->pluck('id');

        $orders = Order::query()
            ->where('merchant_id', $merchantId)
            ->when($storeId !== null, fn ($query) => $query->where('store_id', $storeId));

        return response()->json([
            'area' => 'merchant',
            'stores_count' => $storeIds->count(),
            'products_count' => Product::query()->whereIn('store_id', $storeIds)->count(),
            'orders_count' => (clone $orders)->count(),
            'orders_new_count' => (clone $orders)->where('status', 'new')->count(),
            'customers_count' => Customer::query()
                ->where('merchant_id', $merchantId)
                ->where(function ($query): void {
                    $query->whereNotNull('email')->orWhereNotNull('telegram_id');
                })
                ->count(),
            'revenue_total' => number_format((float) (clone $orders)->where('status', '!=', 'cancelled')->sum('total'), 2, '.', ''),
        ]);
    }
}
