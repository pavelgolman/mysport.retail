<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Support\BusinessTelegram;
use Illuminate\Http\JsonResponse;

class SettingsTelegramWebhookController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(BusinessTelegram::webhookInfo());
    }

    public function store(): JsonResponse
    {
        return response()->json(BusinessTelegram::registerWebhook());
    }
}
