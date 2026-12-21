<?php

namespace App\Http\Controllers\Api\Promo;

use App\Http\Controllers\Controller;
use App\Models\Store;
use App\Support\PromoHost;
use App\Support\StoreContacts;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SiteController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $host = PromoHost::fromRequest($request);

        abort_if($host === null, 404, 'Promo host was not found.');

        $store = Store::query()
            ->with(['merchant.site', 'contact'])
            ->where('landing_domain', $host)
            ->first();

        abort_if($store === null, 404, 'Promo site was not found.');

        $site = $store->merchant?->site;

        abort_if($site === null, 404, 'Promo site was not found.');

        return response()->json([
            'host' => $host,
            'content' => StoreContacts::applyToPromoContent($site->resolvedContent(), $store->resolvedContacts()),
        ]);
    }
}
