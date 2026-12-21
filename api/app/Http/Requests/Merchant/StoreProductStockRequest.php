<?php

namespace App\Http\Requests\Merchant;

use App\Http\Requests\Merchant\Concerns\ValidatesProductStock;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreProductStockRequest extends FormRequest
{
    use ValidatesProductStock;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->prepareStockInput();

        if (! $this->exists('sold')) {
            $this->merge(['sold' => 0]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Store $store */
        $store = $this->route('store');
        /** @var Product $product */
        $product = $this->route('product');

        return $this->stockRules($store, $product);
    }

    public function withValidator(Validator $validator): void
    {
        /** @var Product $product */
        $product = $this->route('product');
        $this->validateUniqueStock($validator, $product);
    }
}
