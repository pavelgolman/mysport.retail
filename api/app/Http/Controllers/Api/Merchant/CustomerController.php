<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Resources\MerchantCustomerResource;
use App\Models\Customer;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $customers = Customer::query()
            ->withCount('orders')
            ->where('merchant_id', MerchantStore::merchantId())
            ->where(function ($query): void {
                $query->whereNotNull('email')->orWhereNotNull('telegram_id');
            })
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where(function ($query) use ($q): void {
                    $query->where('name', 'like', $q)
                        ->orWhere('email', 'like', $q)
                        ->orWhere('phone', 'like', $q)
                        ->orWhere('telegram_username', 'like', $q);
                });
            })
            ->latest('id')
            ->paginate($this->perPage($request));

        return response()->json([
            'data' => MerchantCustomerResource::collection($customers->getCollection()),
            'current_page' => $customers->currentPage(),
            'last_page' => $customers->lastPage(),
            'per_page' => $customers->perPage(),
            'total' => $customers->total(),
        ]);
    }

    public function show(Customer $customer): MerchantCustomerResource
    {
        abort_unless($customer->merchant_id === MerchantStore::merchantId(), 404);
        abort_if($customer->isGuest(), 404);

        return MerchantCustomerResource::make(
            $customer->loadCount('orders')->load(['orders' => fn ($query) => $query->with('delivery')->latest('id')->limit(20)]),
        );
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 15), 100));
    }
}
