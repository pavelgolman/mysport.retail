<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use App\Support\ShopCart;
use App\Support\ShopContext;
use App\Support\ShopCustomer;
use App\Support\ShopThemes;
use App\Support\StoreDelivery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BootstrapController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);
        $shop->store->loadMissing(['contact', 'contacts', 'deliverySettings']);
        $merchant = $shop->merchant->loadMissing('media');
        $logo = $merchant->getFirstMedia('logo');

        return response()->json([
            'host' => $shop->store->domain,
            'locale' => 'uk',
            'currency' => $shop->currency(),
            'currency_label' => 'грн',
            'merchant' => [
                'id' => $merchant->id,
                'key' => $merchant->key,
                'name' => $merchant->name,
                'logo' => $logo ? [
                    'id' => $logo->id,
                    'url' => $logo->getUrl(),
                ] : null,
            ],
            'store' => [
                'id' => $shop->store->id,
                'name' => $shop->store->name,
                'domain' => $shop->store->domain,
                'landing_domain' => $shop->store->landing_domain,
                'theme' => ShopThemes::resolve($shop->store->theme),
                'contacts' => $shop->store->resolvedContacts(),
                'delivery_methods' => StoreDelivery::methods($shop->store),
            ],
        ]);
    }

    public function session(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);
        $customer = ShopCustomer::fromRequest($request, $shop) ?? Customer::query()->create([
            'merchant_id' => $shop->merchant->id,
        ]);

        $shop->customer = $customer;
        $cart = ShopCart::for($customer, $shop);

        return response()->json([
            'token_type' => 'bearer',
            'access_token' => ShopCustomer::issueToken($customer),
            'expires_in' => ShopCustomer::expiresIn(),
            'customer' => CustomerResource::make($customer),
            'cart_count' => (int) $cart->items()->sum('quantity'),
            'wishlist_count' => $customer->wishlistItems()->count(),
            'compare_count' => $customer->compareItems()->count(),
            'currency' => $shop->currency(),
        ]);
    }
}
