<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\NormalizesHosts;
use App\Support\ShopThemes;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStoreRequest extends FormRequest
{
    use NormalizesHosts;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeHostFields(['domain', 'landing_domain']);

        if (! $this->filled('theme')) {
            $this->merge(['theme' => ShopThemes::default()]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'merchant_id' => ['required', 'integer', 'exists:merchants,id'],
            'domain' => ['required', 'string', 'max:255', 'unique:stores,domain'],
            'landing_domain' => $this->uniqueHostRules('stores', 'landing_domain'),
            'name' => ['required', 'string', 'max:255'],
            'theme' => ['sometimes', 'string', Rule::in(ShopThemes::allowed())],
        ];
    }
}
