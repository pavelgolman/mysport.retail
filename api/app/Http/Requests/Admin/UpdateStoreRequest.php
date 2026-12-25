<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\NormalizesHosts;
use App\Models\Store;
use App\Support\ShopThemes;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStoreRequest extends FormRequest
{
    use NormalizesHosts;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeHostFields(['domain', 'landing_domain']);
        $botName = $this->input('telegram_bot_name');
        $this->merge([
            'telegram_bot_name' => is_string($botName) && trim($botName) !== ''
                ? ltrim(trim($botName), '@')
                : null,
        ]);

        $payload = $this->all();

        if (! $this->filled('telegram_bot_token')) {
            unset($payload['telegram_bot_token']);
        }

        $this->replace($payload);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Store $store */
        $store = $this->route('store');

        return [
            'merchant_id' => ['required', 'integer', 'exists:merchants,id'],
            'domain' => ['required', 'string', 'max:255', Rule::unique('stores', 'domain')->ignore($store->id)],
            'landing_domain' => $this->uniqueHostRules('stores', 'landing_domain', $store->id),
            'name' => ['required', 'string', 'max:255'],
            'theme' => ['sometimes', 'string', Rule::in(ShopThemes::allowed())],
            'telegram_bot_name' => [
                'nullable',
                'string',
                'max:64',
                'regex:/^[A-Za-z0-9_]{3,64}$/',
                function (string $attribute, mixed $value, Closure $fail) use ($store): void {
                    if (! is_string($value) || $value === '') {
                        return;
                    }

                    $exists = Store::query()
                        ->whereRaw('lower(telegram_bot_name) = ?', [strtolower($value)])
                        ->where('id', '!=', $store->id)
                        ->exists();

                    if ($exists) {
                        $fail('The telegram bot name has already been taken.');
                    }
                },
            ],
            'telegram_bot_token' => ['sometimes', 'nullable', 'string', 'max:255'],
            'telegram_dev_auth' => ['sometimes', 'boolean'],
        ];
    }
}
