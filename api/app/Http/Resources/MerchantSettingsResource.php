<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MerchantSettingsResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'host_promo' => $this->host_promo,
            'host_shop' => $this->host_shop,
            'currency' => $this->currency ?: 'UAH',
        ];
    }
}
