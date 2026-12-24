<?php

namespace App\Http\Controllers\Api\Telegram;

use App\Http\Controllers\Controller;
use App\Support\BusinessTelegram;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BusinessWebhookController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $secret = $request->headers->get('X-Telegram-Bot-Api-Secret-Token');

        abort_unless(
            is_string($secret) && hash_equals(BusinessTelegram::webhookSecret(), $secret),
            403,
        );

        return response()->json(['ok' => true]);
    }
}
