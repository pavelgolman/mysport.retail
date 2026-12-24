<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\MerchantUserInviteResource;
use App\Models\MerchantUser;
use App\Support\BusinessInvite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class MerchantUserInviteController extends Controller
{
    public function show(MerchantUser $merchantUser): JsonResponse
    {
        $invite = BusinessInvite::current($merchantUser);

        return response()->json([
            'telegram_id' => $merchantUser->telegram_id,
            'telegram_username' => $merchantUser->telegram_username,
            'invite' => $invite ? MerchantUserInviteResource::make($invite) : null,
        ]);
    }

    public function store(MerchantUser $merchantUser): JsonResponse
    {
        $invite = BusinessInvite::issue($merchantUser);

        return MerchantUserInviteResource::make($invite)
            ->response()
            ->setStatusCode(201);
    }

    public function destroyTelegram(MerchantUser $merchantUser): Response
    {
        $merchantUser->forceFill([
            'telegram_id' => null,
            'telegram_username' => null,
        ])->save();

        return response()->noContent();
    }
}
