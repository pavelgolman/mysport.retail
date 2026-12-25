<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MerchantOrderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'store_id' => $this->store_id,
            'customer_id' => $this->customer_id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'delivery' => $this->delivery?->toSnapshotArray(),
            'currency' => $this->currency,
            'total' => number_format((float) $this->total, 2, '.', ''),
            'status' => $this->status,
            'created_at' => $this->created_at,
            'store' => StoreResource::make($this->whenLoaded('store')),
            'customer' => MerchantCustomerResource::make($this->whenLoaded('customer')),
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'name' => $item->name,
                'quantity' => $item->quantity,
                'price' => number_format((float) $item->price, 2, '.', ''),
                'total' => number_format((float) $item->total, 2, '.', ''),
            ])->values()),
        ];
    }
}
