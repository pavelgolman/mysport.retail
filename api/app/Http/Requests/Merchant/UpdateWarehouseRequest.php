<?php

namespace App\Http\Requests\Merchant;

use App\Models\Store;
use App\Models\Warehouse;
use App\Support\MerchantStore;
use Illuminate\Foundation\Http\FormRequest;

class UpdateWarehouseRequest extends FormRequest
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
        /** @var Warehouse $warehouse */
        $warehouse = $this->route('warehouse');
        MerchantStore::authorizeOwned($store, $warehouse);

        return [
            'name' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:255'],
        ];
    }
}
