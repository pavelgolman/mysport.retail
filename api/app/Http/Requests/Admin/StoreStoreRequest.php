<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\NormalizesHosts;
use App\Http\Requests\Concerns\ValidatesStoreContacts;
use Illuminate\Foundation\Http\FormRequest;

class StoreStoreRequest extends FormRequest
{
    use NormalizesHosts;
    use ValidatesStoreContacts;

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
        return [
            'merchant_id' => ['required', 'integer', 'exists:merchants,id'],
            'domain' => ['required', 'string', 'max:255', 'unique:stores,domain'],
            'landing_domain' => $this->uniqueHostRules('stores', 'landing_domain'),
            'name' => ['required', 'string', 'max:255'],
            ...$this->storeContactRules(),
        ];
    }
}
