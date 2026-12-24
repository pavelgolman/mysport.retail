<?php

namespace App\Http\Controllers\Api\Telegram;

use App\Http\Controllers\Controller;
use App\Models\Store;
use App\Support\StoreTelegram;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StoreWebhookController extends Controller
{
    public function __invoke(Request $request, Store $store): JsonResponse
    {
        $secret = $request->headers->get('X-Telegram-Bot-Api-Secret-Token');

        abort_unless(
            is_string($secret) && hash_equals(StoreTelegram::webhookSecret($store), $secret),
            403,
        );

        StoreTelegram::handleUpdate($store, $request->all());

        return response()->json(['ok' => true]);
    }
}
