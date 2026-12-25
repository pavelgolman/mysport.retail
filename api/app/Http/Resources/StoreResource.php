<?php

namespace App\Http\Resources;

use App\Support\ShopThemes;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StoreResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $delivery = $this->resolvedDeliverySettings();

        return [
            'id' => $this->id,
            'merchant_id' => $this->merchant_id,
            'domain' => $this->domain,
            'landing_domain' => $this->landing_domain,
            'name' => $this->name,
            'theme' => ShopThemes::resolve($this->theme),
            'telegram_bot_name' => $this->telegram_bot_name,
            'telegram_bot_token_set' => filled($this->telegram_bot_token),
            'telegram_dev_auth' => (bool) $this->telegram_dev_auth,
            'delivery' => $delivery->toAdminArray(),
            'contacts' => $this->resolvedContacts(),
            'merchant' => MerchantResource::make($this->whenLoaded('merchant')),
            'logo' => $this->when(
                $this->relationLoaded('media'),
                fn () => ($media = $this->getFirstMedia('logo')) ? MediaResource::make($media) : null,
            ),
        ];
    }
}
