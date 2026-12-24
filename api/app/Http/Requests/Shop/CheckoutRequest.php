<?php

namespace App\Http\Requests\Shop;

use App\Support\ShopContext;
use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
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
        $customer = ShopContext::from($this)->customer;
        $emailRequired = $customer === null || $customer->telegram_id === null;

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [$emailRequired ? 'required' : 'nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:32'],
        ];
    }
}
