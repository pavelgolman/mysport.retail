<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StoreResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'merchant_id' => $this->merchant_id,
            'domain' => $this->domain,
            'name' => $this->name,
            'merchant' => MerchantResource::make($this->whenLoaded('merchant')),
            'logo' => $this->when(
                $this->relationLoaded('media'),
                fn () => ($media = $this->getFirstMedia('logo')) ? MediaResource::make($media) : null,
            ),
        ];
    }
}
