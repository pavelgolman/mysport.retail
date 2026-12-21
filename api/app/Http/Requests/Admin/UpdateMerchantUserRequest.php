<?php

namespace App\Http\Requests\Admin;

use App\Enums\AccountStatus;
use App\Models\MerchantUser;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateMerchantUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->input('password') === '') {
            $this->merge(['password' => null]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var MerchantUser $merchantUser */
        $merchantUser = $this->route('merchant_user');

        return [
            'merchant_id' => ['required', 'integer', 'exists:merchants,id'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('merchant_users', 'email')->ignore($merchantUser->id)],
            'phone' => ['nullable', 'string', 'max:32'],
            'status' => ['required', Rule::enum(AccountStatus::class)],
            'password' => ['nullable', Password::defaults()],
        ];
    }
}
