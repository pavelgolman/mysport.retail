<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Store;
use App\Support\StoreTelegram;
use Illuminate\Http\JsonResponse;

class StoreTelegramWebhookController extends Controller
{
    public function show(Store $store): JsonResponse
    {
        return response()->json(StoreTelegram::webhookInfo($store));
    }

    public function store(Store $store): JsonResponse
    {
        return response()->json(StoreTelegram::registerWebhook($store));
    }
}
