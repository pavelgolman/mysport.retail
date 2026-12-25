<?php

namespace App\Http\Requests\Concerns;

trait ValidatesStoreDelivery
{
    /**
     * @return array<string, mixed>
     */
    protected function storeDeliveryRules(): array
    {
        return [
            'delivery_novaposhta' => ['sometimes', 'boolean'],
            'delivery_meest' => ['sometimes', 'boolean'],
            'delivery_ukrposhta' => ['sometimes', 'boolean'],
            'delivery_pickup' => ['sometimes', 'boolean'],
            'novaposhta_api_key' => ['sometimes', 'nullable', 'string', 'max:255'],
            'ukrposhta_bearer' => ['sometimes', 'nullable', 'string', 'max:255'],
            'meest_login' => ['sometimes', 'nullable', 'string', 'max:255'],
            'meest_password' => ['sometimes', 'nullable', 'string', 'max:255'],
        ];
    }
}
