<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $botName = $this->input('telegram_bot_name');
        $this->merge([
            'telegram_bot_name' => is_string($botName) && trim($botName) !== ''
                ? ltrim(trim($botName), '@')
                : null,
        ]);

        if (! $this->filled('telegram_bot_token')) {
            $this->request->remove('telegram_bot_token');
        }

        if (! $this->filled('proxy_url')) {
            $this->request->remove('proxy_url');
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'telegram_bot_name' => ['nullable', 'string', 'max:64', 'regex:/^[A-Za-z0-9_]{3,64}$/'],
            'telegram_bot_token' => ['sometimes', 'nullable', 'string', 'max:255'],
            'telegram_dev_auth' => ['sometimes', 'boolean'],
            'proxy_url' => ['sometimes', 'nullable', 'string', 'max:2048', 'regex:/^https?:\/\/.+/i'],
        ];
    }
}
