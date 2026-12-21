<?php

namespace App\Http\Requests\Admin;

use App\Models\Store;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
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
            'name' => ['required', 'string', 'max:255'],
        ];
    }
}
