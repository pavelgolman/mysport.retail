<?php

namespace App\Http\Requests\Admin;

use App\Models\Merchant;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMerchantRequest extends FormRequest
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
        /** @var Merchant $merchant */
        $merchant = $this->route('merchant');

        return [
            'key' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('merchants', 'key')->ignore($merchant->id)],
            'name' => ['required', 'string', 'max:255'],
            'settings' => ['sometimes', 'array'],
            'settings.currency' => ['sometimes', 'string', 'size:3'],
        ];
    }
}
