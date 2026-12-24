<?php

namespace App\Http\Resources;

use App\Models\MerchantUser;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AccountResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'status' => $this->status->value,
            'merchant_id' => $this->when(isset($this->merchant_id), $this->merchant_id),
            'merchant' => MerchantResource::make($this->whenLoaded('merchant')),
            'telegram_id' => $this->when($this->resource instanceof MerchantUser, fn () => $this->telegram_id),
            'telegram_username' => $this->when($this->resource instanceof MerchantUser, fn () => $this->telegram_username),
            'email_verified_at' => $this->email_verified_at,
            'created_at' => $this->created_at,
        ];
    }
}
