<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\NormalizesHosts;
use App\Models\Merchant;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMerchantRequest extends FormRequest
{
    use NormalizesHosts;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeHosts();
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
            'settings.host_promo' => $this->hostRules('host_promo', $merchant->id),
            'settings.host_shop' => $this->hostRules('host_shop', $merchant->id),
        ];
    }
}
