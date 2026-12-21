<?php

namespace App\Http\Middleware;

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

        $store = Store::query()
            ->with(['merchant.settings', 'contact'])
            ->where('domain', $host)
            ->first();

        $settings = $store?->merchant?->settings;

        abort_if($store === null || $settings === null || $store->merchant === null, 404, 'Shop was not found.');

        $request->attributes->set('shop', new ShopContext(
            $store->merchant,
            $store,
            $settings,
        ));

        return $next($request);
    }
}
