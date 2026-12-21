<?php

namespace App\Http\Requests\Merchant;

use App\Http\Requests\Merchant\Concerns\ValidatesProductStock;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateProductStockRequest extends FormRequest
{
    use ValidatesProductStock;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->prepareStockInput();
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
        /** @var ProductStock $stock */
        $stock = $this->route('stock');

        return $this->stockRules($store, $product, $stock);
    }

    public function withValidator(Validator $validator): void
    {
        /** @var Product $product */
        $product = $this->route('product');
        /** @var ProductStock $stock */
        $stock = $this->route('stock');
        $this->validateUniqueStock($validator, $product, $stock);
    }
}
