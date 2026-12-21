<?php

namespace App\Http\Requests\Merchant;

use App\Models\Category;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateCategoryRequest extends FormRequest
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
        /** @var Category $category */
        $category = $this->route('category');
        MerchantStore::authorizeOwned($store, $category);

        return [
            'name' => ['required', 'string', 'max:255'],
            'parent_id' => [
                'nullable',
                'integer',
                Rule::exists('categories', 'id')->where('store_id', $store->id),
            ],
            'main_media_id' => ['nullable', 'integer'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Category $category */
            $category = $this->route('category');
            $parentId = $this->integer('parent_id') ?: null;

            if ($parentId && (int) $category->id === $parentId) {
                $validator->errors()->add('parent_id', 'Category cannot be its own parent.');
            }

            if ($this->filled('main_media_id')) {
                $belongs = $category->media()
                    ->where('collection_name', 'photos')
                    ->whereKey($this->integer('main_media_id'))
                    ->exists();

                if (! $belongs) {
                    $validator->errors()->add('main_media_id', 'Main image must be one of the category photos.');
                }
            }
        });
    }
}
