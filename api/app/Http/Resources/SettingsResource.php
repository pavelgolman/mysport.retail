<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SettingsResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'telegram_bot_name' => $this->telegram_bot_name,
            'telegram_bot_token_set' => filled($this->telegram_bot_token),
            'telegram_dev_auth' => (bool) $this->telegram_dev_auth,
            'brightdata_api_key_set' => filled($this->brightdata_api_key),
            'brightdata_zone' => $this->brightdata_zone,
            'brightdata_country' => $this->brightdata_country,
        ];
    }
}
