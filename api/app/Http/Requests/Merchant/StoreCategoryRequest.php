<?php

namespace App\Http\Requests\Merchant;

use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreCategoryRequest extends FormRequest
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
        MerchantStore::authorize($store);

        return [
            'name' => ['required', 'string', 'max:255'],
            'parent_id' => [
                'nullable',
                'integer',
                Rule::exists('categories', 'id')->where('store_id', $store->id),
            ],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $category = $this->route('category');
            $parentId = $this->integer('parent_id') ?: null;

            if ($category && $parentId && (int) $category->id === $parentId) {
                $validator->errors()->add('parent_id', 'Category cannot be its own parent.');
            }
        });
    }
}
