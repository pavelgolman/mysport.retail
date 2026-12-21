<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreWarehouseRequest;
use App\Http\Requests\Merchant\UpdateWarehouseRequest;
use App\Http\Resources\WarehouseResource;
use App\Models\Store;
use App\Models\Warehouse;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class WarehouseController extends Controller
{
    public function index(Request $request, Store $store): JsonResponse
    {
        MerchantStore::authorize($store);

        $warehouses = $store->warehouses()
            ->with('media')
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where(function ($query) use ($q): void {
                    $query->where('name', 'like', $q)
                        ->orWhere('address', 'like', $q);
                });
            })
            ->orderBy('id')
            ->paginate($this->perPage($request));

        return response()->json([
            'data' => WarehouseResource::collection($warehouses->getCollection()),
            'current_page' => $warehouses->currentPage(),
            'last_page' => $warehouses->lastPage(),
            'per_page' => $warehouses->perPage(),
            'total' => $warehouses->total(),
        ]);
    }

    public function store(StoreWarehouseRequest $request, Store $store): JsonResponse
    {
        $warehouse = $store->warehouses()->create($request->safe()->only(['name', 'address']));

        return WarehouseResource::make($warehouse->load('media'))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Store $store, Warehouse $warehouse): WarehouseResource
    {
        MerchantStore::authorizeOwned($store, $warehouse);

        return WarehouseResource::make($warehouse->load('media'));
    }

    public function update(UpdateWarehouseRequest $request, Store $store, Warehouse $warehouse): WarehouseResource
    {
        $warehouse->update($request->safe()->only(['name', 'address']));

        return WarehouseResource::make($warehouse->refresh()->load('media'));
    }

    public function destroy(Store $store, Warehouse $warehouse): JsonResponse|Response
    {
        MerchantStore::authorizeOwned($store, $warehouse);

        if ($warehouse->stocks()->exists()) {
            return response()->json([
                'message' => 'Warehouse has stock records and cannot be deleted.',
            ], 422);
        }

        $warehouse->clearMediaCollection('logo');
        $warehouse->delete();

        return response()->noContent();
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 15), 100));
    }
}
