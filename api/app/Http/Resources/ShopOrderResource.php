<?php

namespace App\Http\Resources;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShopOrderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $image = fn (?Product $product) => $product?->mainMedia ?? $product?->getFirstMedia('photos');

        return [
            'id' => $this->id,
            'status' => $this->status,
            'currency' => $this->currency,
            'total' => number_format((float) $this->total, 2, '.', ''),
            'name' => $this->name,
            'phone' => $this->phone,
            'delivery' => $this->delivery?->toSnapshotArray(),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'product_stock_id' => $item->product_stock_id,
                'name' => $item->name,
                'color' => $item->stock?->color,
                'size' => $item->stock?->size,
                'image' => ($media = $image($item->product)) ? MediaResource::make($media) : null,
                'quantity' => $item->quantity,
                'price' => number_format((float) $item->price, 2, '.', ''),
                'total' => number_format((float) $item->total, 2, '.', ''),
            ])->values()),
        ];
    }
}
