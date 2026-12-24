<?php

namespace App\Http\Resources;

use App\Support\BusinessInvite;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MerchantUserInviteResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $links = BusinessInvite::links($this->resource);

        return [
            'id' => $this->id,
            'code' => $this->code,
            'bot_name' => $links['bot_name'],
            'telegram_url' => $links['telegram_url'],
            'used_at' => $this->used_at,
            'revoked_at' => $this->revoked_at,
            'created_at' => $this->created_at,
        ];
    }
}
