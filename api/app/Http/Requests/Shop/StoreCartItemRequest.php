<?php

namespace App\Http\Requests\Shop;

use Illuminate\Foundation\Http\FormRequest;

class StoreCartItemRequest extends FormRequest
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
        return [
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'product_stock_id' => ['nullable', 'integer', 'exists:product_stocks,id'],
            'quantity' => ['sometimes', 'integer', 'min:1', 'max:999'],
        ];
    }
}
