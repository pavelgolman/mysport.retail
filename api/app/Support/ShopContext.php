<?php

namespace App\Support;

use App\Models\Customer;
use App\Models\Merchant;
use App\Models\MerchantSettings;
use App\Models\Store;
use Illuminate\Http\Request;

class ShopContext
{
    public function __construct(
        public Merchant $merchant,
        public Store $store,
        public MerchantSettings $settings,
        public ?Customer $customer = null,
    ) {}

    public static function from(Request $request): self
    {
        $context = $request->attributes->get('shop');

        abort_unless($context instanceof self, 500, 'Shop context is missing.');

        return $context;
    }

    public function currency(): string
    {
        $currency = strtoupper((string) ($this->settings->currency ?: 'UAH'));

        return $currency !== '' ? $currency : 'UAH';
    }
}
