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
            'proxy_url_set' => filled($this->proxy_url),
        ];
    }
}
