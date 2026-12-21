<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\AccountStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreMerchantUserRequest;
use App\Http\Requests\Admin\UpdateMerchantUserRequest;
use App\Http\Resources\AccountResource;
use App\Models\MerchantUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class MerchantUserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $users = MerchantUser::query()
            ->with('merchant')
            ->when($request->filled('merchant_id'), fn ($query) => $query->where('merchant_id', $request->integer('merchant_id')))
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where(function ($query) use ($q): void {
                    $query->where('name', 'like', $q)
                        ->orWhere('email', 'like', $q);
                });
            })
            ->orderBy('id')
            ->paginate($this->perPage($request));

        return response()->json([
            'data' => AccountResource::collection($users->getCollection()),
            'current_page' => $users->currentPage(),
            'last_page' => $users->lastPage(),
            'per_page' => $users->perPage(),
            'total' => $users->total(),
        ]);
    }

    public function store(StoreMerchantUserRequest $request): JsonResponse
    {
        $user = MerchantUser::query()->create([
            ...$request->safe()->only(['merchant_id', 'name', 'email', 'phone', 'password']),
            'status' => $request->validated('status', AccountStatus::Active->value),
        ]);

        return AccountResource::make($user->load('merchant'))
            ->response()
            ->setStatusCode(201);
    }

    public function show(MerchantUser $merchantUser): AccountResource
    {
        return AccountResource::make($merchantUser->load('merchant'));
    }

    public function update(UpdateMerchantUserRequest $request, MerchantUser $merchantUser): AccountResource
    {
        $payload = $request->safe()->only(['merchant_id', 'name', 'email', 'phone', 'status']);

        if ($request->filled('password')) {
            $payload['password'] = $request->validated('password');
        }

        $merchantUser->update($payload);

        return AccountResource::make($merchantUser->refresh()->load('merchant'));
    }

    public function destroy(MerchantUser $merchantUser): Response
    {
        $merchantUser->delete();

        return response()->noContent();
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 15), 100));
    }
}
