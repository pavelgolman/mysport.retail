<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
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
            ->with('media')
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

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 100), 100));
    }
}
