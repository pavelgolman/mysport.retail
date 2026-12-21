<?php

namespace App\Http\Requests\Merchant;

use App\Models\Product;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateProductRequest extends FormRequest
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
        /** @var Product $product */
        $product = $this->route('product');
        MerchantStore::authorizeOwned($store, $product);

        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
            'category_ids' => ['sometimes', 'array'],
            'category_ids.*' => [
                'integer',
                Rule::exists('categories', 'id')->where('store_id', $store->id),
            ],
            'main_media_id' => ['nullable', 'integer'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if (! $this->filled('main_media_id')) {
                return;
            }

            /** @var Product $product */
            $product = $this->route('product');
            $belongs = $product->media()
                ->where('collection_name', 'photos')
                ->whereKey($this->integer('main_media_id'))
                ->exists();

            if (! $belongs) {
                $validator->errors()->add('main_media_id', 'Main image must be one of the product photos.');
            }
        });
    }
}
