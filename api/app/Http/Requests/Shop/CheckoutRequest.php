<?php

namespace App\Http\Requests\Shop;

use App\Enums\DeliveryMethod;
use App\Support\ShopContext;
use App\Support\StoreDelivery;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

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
        $shop = ShopContext::from($this);
        $shop->store->loadMissing(['contact', 'contacts', 'deliverySettings']);
        $customer = $shop->customer;
        $emailRequired = $customer === null || $customer->telegram_id === null;
        $enabled = StoreDelivery::enabledIds($shop->store);
        $method = DeliveryMethod::tryFrom((string) $this->input('delivery_method'));
        $carrier = $method instanceof DeliveryMethod && $method->isCarrier();
        $pickup = $method === DeliveryMethod::Pickup;
        $pickupContactIds = $shop->store->contacts->pluck('id')->all();

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [$emailRequired ? 'required' : 'nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:32'],
            'delivery_method' => [$enabled === [] ? 'nullable' : 'required', 'string', Rule::in($enabled)],
            'delivery_city' => [$carrier ? 'required' : 'nullable', 'string', 'max:255'],
            'delivery_city_ref' => ['nullable', 'string', 'max:64'],
            'delivery_point' => [$carrier ? 'required' : 'nullable', 'string', 'max:255'],
            'delivery_point_ref' => ['nullable', 'string', 'max:64'],
            'store_contact_id' => [$pickup ? 'required' : 'nullable', 'integer', Rule::in($pickupContactIds)],
        ];
    }
}
