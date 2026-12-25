<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\UpdateStoreRequest;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StoreController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $stores = Store::query()
            ->with(['media', 'contact', 'deliverySettings'])
            ->where('merchant_id', MerchantStore::merchantId())
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where(function ($query) use ($q): void {
                    $query->where('name', 'like', $q)
                        ->orWhere('domain', 'like', $q);
                });
            })
            ->orderBy('id')
            ->paginate($this->perPage($request));

        return response()->json([
            'data' => StoreResource::collection($stores->getCollection()),
            'current_page' => $stores->currentPage(),
            'last_page' => $stores->lastPage(),
            'per_page' => $stores->perPage(),
            'total' => $stores->total(),
        ]);
    }

    public function show(Store $store): StoreResource
    {
        return StoreResource::make(MerchantStore::authorize($store)->load(['media', 'contact', 'deliverySettings']));
    }

    public function update(UpdateStoreRequest $request, Store $store): StoreResource
    {
        MerchantStore::authorize($store);

        $payload = $request->validated();
        $contacts = $payload['contacts'] ?? null;
        $hasContacts = array_key_exists('contacts', $payload);
        unset($payload['contacts']);

        $store->update($payload);

        if ($hasContacts) {
            $store->saveContacts($contacts);
        }

        return StoreResource::make($store->refresh()->load(['media', 'contact', 'deliverySettings']));
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 100), 100));
    }
}
