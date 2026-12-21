<?php

namespace App\Support;

use App\Models\MerchantUser;
use App\Models\Store;
use Illuminate\Database\Eloquent\Model;

class MerchantStore
{
    public static function merchantId(): int
    {
        $user = auth('merchant')->user();

        abort_unless($user instanceof MerchantUser, 401);

        return (int) $user->merchant_id;
    }

    public static function authorize(Store $store): Store
    {
        abort_unless($store->merchant_id === self::merchantId(), 404);

        return $store;
    }

    public static function authorizeOwned(Store $store, Model $record, string $storeKey = 'store_id'): Model
    {
        self::authorize($store);

        abort_unless((int) $record->getAttribute($storeKey) === (int) $store->id, 404);

        return $record;
    }
}
