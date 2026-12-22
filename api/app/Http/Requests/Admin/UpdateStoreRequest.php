<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\NormalizesHosts;
use App\Models\Store;
use App\Support\ShopThemes;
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
        ];
    }
}
