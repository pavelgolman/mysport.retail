<?php

namespace App\Http\Requests\Merchant;

use App\Models\Store;
use App\Support\HomeBlocks;
use App\Support\MerchantStore;
use App\Support\ShopThemes;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateHomeRequest extends FormRequest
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

        $rules = [
            'blocks' => ['required', 'array'],
        ];

        foreach (HomeBlocks::keysForTheme(ShopThemes::resolve($store->theme)) as $key) {
            $rules["blocks.{$key}"] = ['sometimes', 'array', 'max:'.HomeBlocks::limit($key)];
            $rules["blocks.{$key}.*"] = [
                'integer',
                'distinct',
                Rule::exists('products', 'id')->where('store_id', $store->id),
            ];
        }

        return $rules;
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Store $store */
            $store = $this->route('store');
            $allowed = HomeBlocks::keysForTheme(ShopThemes::resolve($store->theme));
            $blocks = $this->input('blocks');

            if (! is_array($blocks)) {
                return;
            }

            foreach (array_keys($blocks) as $key) {
                if (! in_array((string) $key, $allowed, true)) {
                    $validator->errors()->add('blocks', 'Unknown homepage block.');
                }
            }
        });
    }
}
