<?php

namespace App\Http\Middleware;

use App\Models\MerchantSettings;
use App\Models\Store;
use App\Support\ShopContext;
use App\Support\ShopHost;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveShop
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $host = ShopHost::fromRequest($request);

        abort_if($host === null, 404, 'Shop host was not found.');

        $settings = MerchantSettings::query()
            ->with('merchant')
            ->where('host_shop', $host)
            ->first();

        $store = null;

        if ($settings !== null) {
            $store = Store::query()
                ->where('merchant_id', $settings->merchant_id)
                ->orderBy('id')
                ->first();
        } else {
            $store = Store::query()
                ->with('merchant.settings')
                ->where('domain', $host)
                ->first();
            $settings = $store?->merchant?->settings;
        }

        abort_if($settings === null || $store === null || $settings->merchant === null, 404, 'Shop was not found.');

        $request->attributes->set('shop', new ShopContext(
            $settings->merchant,
            $store,
            $settings,
        ));

        return $next($request);
    }
}
