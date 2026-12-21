<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MerchantResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'key' => $this->key,
            'name' => $this->name,
            'settings' => MerchantSettingsResource::make($this->whenLoaded('settings')),
            'logo' => $this->when(
                $this->relationLoaded('media'),
                fn () => ($media = $this->getFirstMedia('logo')) ? MediaResource::make($media) : null,
            ),
        ];
    }
}
