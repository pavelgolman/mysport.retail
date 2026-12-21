<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MerchantSiteResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'merchant_id' => $this->merchant_id,
            'landing_domain' => $this->merchant?->stores
                ?->first(fn ($store) => filled($store->landing_domain))
                ?->landing_domain,
            'content' => $this->resolvedContent(),
        ];
    }
}
