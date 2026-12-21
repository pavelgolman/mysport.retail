<?php

namespace App\Http\Middleware;

use App\Support\ShopContext;
use App\Support\ShopCustomer;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveShopCustomer
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $shop = ShopContext::from($request);
        $customer = ShopCustomer::fromRequest($request, $shop);

        abort_if($customer === null, 401, 'Unauthenticated.');

        $shop->customer = $customer;
        $request->attributes->set('shop', $shop);
        auth('customer')->setUser($customer);

        return $next($request);
    }
}
