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

        if ($this->exists('brightdata_zone')) {
            $zone = $this->input('brightdata_zone');
            $this->merge([
                'brightdata_zone' => is_string($zone) && trim($zone) !== '' ? trim($zone) : null,
            ]);
        }

        if ($this->exists('brightdata_country')) {
            $country = $this->input('brightdata_country');
            $this->merge([
                'brightdata_country' => is_string($country) && trim($country) !== ''
                    ? strtolower(trim($country))
                    : null,
            ]);
        }

        if (! $this->filled('brightdata_api_key')) {
            $this->request->remove('brightdata_api_key');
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
            'brightdata_api_key' => ['sometimes', 'nullable', 'string', 'max:255'],
            'brightdata_zone' => ['sometimes', 'nullable', 'string', 'max:255'],
            'brightdata_country' => ['sometimes', 'nullable', 'string', 'size:2', 'alpha'],
        ];
    }
}
