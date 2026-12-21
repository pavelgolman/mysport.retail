<?php

namespace App\Support;

use App\Models\CartItem;
use App\Models\CompareItem;
use App\Models\Customer;
use App\Models\WishlistItem;
use Illuminate\Http\Request;
use PHPOpenSourceSaver\JWTAuth\Exceptions\JWTException;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class ShopCustomer
{
    public static function ttlMinutes(): int
    {
        return max(1, (int) config('jwt.customer_ttl', 525600));
    }

    public static function expiresIn(): int
    {
        return self::ttlMinutes() * 60;
    }

    public static function issueToken(Customer $customer): string
    {
        $guard = self::guard();
        $guard->setTTL(self::ttlMinutes());

        return $guard->login($customer);
    }

    public static function fromRequest(Request $request, ShopContext $shop): ?Customer
    {
        $token = $request->bearerToken();

        if (! is_string($token) || $token === '') {
            return null;
        }

        try {
            $customer = self::guard()->setToken($token)->user();
        } catch (JWTException) {
            return null;
        }

        if (! $customer instanceof Customer) {
            return null;
        }

        if ((int) $customer->merchant_id !== (int) $shop->merchant->id) {
            return null;
        }

        return $customer;
    }

    public static function mergeGuest(Request $request, ShopContext $shop, Customer $customer): void
    {
        $guest = self::fromRequest($request, $shop);

        if ($guest === null || ! $guest->isGuest() || (int) $guest->id === (int) $customer->id) {
            return;
        }

        $targetCart = ShopCart::for($customer, $shop);
        $guest->load(['cart.items', 'wishlistItems', 'compareItems']);
        $guestCart = $guest->cart;

        if ($guestCart) {
            foreach ($guestCart->items as $item) {
                $existing = $targetCart->items()
                    ->where('product_id', $item->product_id)
                    ->where('product_stock_id', $item->product_stock_id)
                    ->first();

                if ($existing instanceof CartItem) {
                    $existing->update(['quantity' => $existing->quantity + $item->quantity]);
                } else {
                    $targetCart->items()->create([
                        'product_id' => $item->product_id,
                        'product_stock_id' => $item->product_stock_id,
                        'quantity' => $item->quantity,
                    ]);
                }
            }
        }

        foreach ($guest->wishlistItems as $item) {
            WishlistItem::query()->firstOrCreate([
                'customer_id' => $customer->id,
                'product_id' => $item->product_id,
            ]);
        }

        foreach ($guest->compareItems as $item) {
            CompareItem::query()->firstOrCreate([
                'customer_id' => $customer->id,
                'product_id' => $item->product_id,
            ]);
        }

        $guest->delete();
    }

    public static function guard(): JWTGuard
    {
        /** @var JWTGuard $guard */
        $guard = auth('customer');

        return $guard;
    }
}
