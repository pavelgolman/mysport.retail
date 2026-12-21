<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreStoreRequest;
use App\Http\Requests\Admin\UpdateStoreRequest;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class StoreController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $stores = Store::query()
            ->with(['merchant.media', 'media', 'contact'])
            ->when($request->filled('merchant_id'), fn ($query) => $query->where('merchant_id', $request->integer('merchant_id')))
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where(function ($query) use ($q): void {
                    $query->where('name', 'like', $q)
                        ->orWhere('domain', 'like', $q)
                        ->orWhere('landing_domain', 'like', $q);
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

    public function store(StoreStoreRequest $request): JsonResponse
    {
        $payload = $request->validated();
        $contacts = $payload['contacts'] ?? null;
        unset($payload['contacts']);

        $store = Store::query()->create($payload);
        $store->saveContacts($contacts);

        return StoreResource::make($store->load(['merchant.media', 'media', 'contact']))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Store $store): StoreResource
    {
        return StoreResource::make($store->load(['merchant.media', 'media', 'contact']));
    }

    public function update(UpdateStoreRequest $request, Store $store): StoreResource
    {
        $payload = $request->validated();
        $contacts = $payload['contacts'] ?? null;
        $hasContacts = array_key_exists('contacts', $payload);
        unset($payload['contacts']);

        $store->update($payload);

        if ($hasContacts) {
            $store->saveContacts($contacts);
        }

        return StoreResource::make($store->refresh()->load(['merchant.media', 'media', 'contact']));
    }

    public function destroy(Store $store): JsonResponse|Response
    {
        if ($store->categories()->exists() || $store->products()->exists() || $store->warehouses()->exists()) {
            return response()->json([
                'message' => 'Store has related records and cannot be deleted.',
            ], 422);
        }

        $store->clearMediaCollection('logo');
        $store->delete();

        return response()->noContent();
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 15), 100));
    }
}
