<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreMerchantRequest;
use App\Http\Requests\Admin\UpdateMerchantRequest;
use App\Http\Resources\MerchantResource;
use App\Models\Merchant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class MerchantController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $merchants = Merchant::query()
            ->with(['settings', 'media'])
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where(function ($query) use ($q): void {
                    $query->where('name', 'like', $q)
                        ->orWhere('key', 'like', $q);
                });
            })
            ->orderBy('id')
            ->paginate($this->perPage($request));

        return response()->json([
            'data' => MerchantResource::collection($merchants->getCollection()),
            'current_page' => $merchants->currentPage(),
            'last_page' => $merchants->lastPage(),
            'per_page' => $merchants->perPage(),
            'total' => $merchants->total(),
        ]);
    }

    public function store(StoreMerchantRequest $request): JsonResponse
    {
        $merchant = DB::transaction(function () use ($request): Merchant {
            $merchant = Merchant::query()->create($request->safe()->only(['key', 'name']));
            $merchant->settings()->update($this->settingsPayload($request->safe()->input('settings', [])));

            return $merchant->load(['settings', 'media']);
        });

        return MerchantResource::make($merchant)
            ->response()
            ->setStatusCode(201);
    }

    public function show(Merchant $merchant): MerchantResource
    {
        return MerchantResource::make($merchant->load(['settings', 'media']));
    }

    public function update(UpdateMerchantRequest $request, Merchant $merchant): MerchantResource
    {
        DB::transaction(function () use ($request, $merchant): void {
            $merchant->update($request->safe()->only(['key', 'name']));

            if ($request->exists('settings')) {
                $merchant->settings()->update($this->settingsPayload($request->safe()->input('settings', [])));
            }
        });

        return MerchantResource::make($merchant->refresh()->load(['settings', 'media']));
    }

    public function destroy(Merchant $merchant): JsonResponse|Response
    {
        if ($merchant->hasRelatedRecords()) {
            return response()->json([
                'message' => 'Merchant has related records and cannot be deleted.',
            ], 422);
        }

        $merchant->clearMediaCollection('logo');
        $merchant->delete();

        return response()->noContent();
    }

    /**
     * @param  array<string, mixed>  $settings
     * @return array<string, mixed>
     */
    private function settingsPayload(array $settings): array
    {
        if (isset($settings['currency']) && is_string($settings['currency'])) {
            $settings['currency'] = strtoupper($settings['currency']);
        }

        return $settings;
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 15), 100));
    }
}
