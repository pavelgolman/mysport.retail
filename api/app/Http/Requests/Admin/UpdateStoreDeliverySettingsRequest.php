<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\ValidatesStoreDelivery;
use Illuminate\Foundation\Http\FormRequest;

class UpdateStoreDeliverySettingsRequest extends FormRequest
{
    use ValidatesStoreDelivery;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $payload = $this->all();

        foreach (['novaposhta_api_key', 'ukrposhta_bearer', 'meest_password'] as $secret) {
            if (! filled($payload[$secret] ?? null)) {
                unset($payload[$secret]);
            }
        }

        if (array_key_exists('meest_login', $payload)) {
            $login = $payload['meest_login'];
            $payload['meest_login'] = is_string($login) && trim($login) !== '' ? trim($login) : null;
        }

        $this->replace($payload);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return $this->storeDeliveryRules();
    }
}
