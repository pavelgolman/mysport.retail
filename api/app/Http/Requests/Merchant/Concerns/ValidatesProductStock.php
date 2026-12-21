<?php

namespace App\Http\Requests\Merchant\Concerns;

use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

trait ValidatesProductStock
{
    /**
     * @return array<string, mixed>
     */
    protected function stockRules(Store $store, Product $product, ?ProductStock $stock = null): array
    {
        MerchantStore::authorizeOwned($store, $product);

        if ($stock instanceof ProductStock) {
            abort_unless((int) $stock->product_id === (int) $product->id, 404);
        }

        return [
            'warehouse_id' => [
                'required',
                'integer',
                Rule::exists('warehouses', 'id')->where('store_id', $store->id),
            ],
            'color' => ['nullable', 'string', 'max:255'],
            'size' => ['nullable', 'string', 'max:255'],
            'price' => ['required', 'numeric', 'min:0', 'decimal:0,2'],
            'quantity' => ['required', 'integer', 'min:0'],
            'sold' => ['required', 'integer', 'min:0', 'lte:quantity'],
        ];
    }

    protected function prepareStockInput(): void
    {
        $this->merge([
            'color' => $this->normalizedStockAttr('color'),
            'size' => $this->normalizedStockAttr('size'),
        ]);
    }

    protected function validateUniqueStock(Validator $validator, Product $product, ?ProductStock $stock = null): void
    {
        $validator->after(function (Validator $validator) use ($product, $stock): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $color = $this->normalizedStockAttr('color');
            $size = $this->normalizedStockAttr('size');

            $exists = ProductStock::query()
                ->where('product_id', $product->id)
                ->where('warehouse_id', $this->integer('warehouse_id'))
                ->when(
                    $color === null,
                    fn ($query) => $query->whereNull('color'),
                    fn ($query) => $query->where('color', $color),
                )
                ->when(
                    $size === null,
                    fn ($query) => $query->whereNull('size'),
                    fn ($query) => $query->where('size', $size),
                )
                ->when($stock instanceof ProductStock, fn ($query) => $query->whereKeyNot($stock->id))
                ->exists();

            if ($exists) {
                $validator->errors()->add('warehouse_id', 'This warehouse already has stock for this color and size.');
            }
        });
    }

    private function normalizedStockAttr(string $key): ?string
    {
        if (! $this->exists($key)) {
            return null;
        }

        $value = trim((string) $this->input($key));

        return $value === '' ? null : $value;
    }
}
