<?php

namespace App\Http\Requests\Merchant;

use App\Http\Requests\Admin\Concerns\NormalizesHosts;
use App\Http\Requests\Concerns\ValidatesStoreContacts;
use App\Models\Store;
use Illuminate\Foundation\Http\FormRequest;

class UpdateStoreRequest extends FormRequest
{
    use NormalizesHosts;
    use ValidatesStoreContacts;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeHostFields(['landing_domain']);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Store $store */
        $store = $this->route('store');

        return [
            'landing_domain' => $this->uniqueHostRules('stores', 'landing_domain', $store->id),
            ...$this->storeContactRules(),
        ];
    }
}
