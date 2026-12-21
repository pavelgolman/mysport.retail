<?php

namespace App\Http\Controllers\Api\Promo;

use App\Http\Controllers\Controller;
use App\Models\MerchantSettings;
use App\Support\PromoHost;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SiteController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $host = PromoHost::fromRequest($request);

        abort_if($host === null, 404, 'Promo host was not found.');

        $settings = MerchantSettings::query()
            ->with('merchant.site')
            ->where('host_promo', $host)
            ->first();

        abort_if($settings === null, 404, 'Promo site was not found.');

        $site = $settings->merchant?->site;

        abort_if($site === null, 404, 'Promo site was not found.');

        return response()->json([
            'host' => $host,
            'content' => $site->resolvedContent(),
        ]);
    }
}
