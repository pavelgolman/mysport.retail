<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShopProductResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $stocks = $this->relationLoaded('stocks') ? $this->stocks : collect();
        $available = $stocks->filter(fn ($stock) => (int) $stock->left > 0);
        $priceSource = $available->isNotEmpty() ? $available : $stocks;
        $price = $priceSource->min('price');
        $left = (int) $stocks->sum('left');
        $defaultStock = $available->sortBy('price')->first() ?? $stocks->sortBy('price')->first();

        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'price' => $price !== null ? number_format((float) $price, 2, '.', '') : null,
            'left' => $left,
            'in_stock' => $left > 0,
            'default_stock_id' => $defaultStock?->id,
            'main_image' => MediaResource::make($this->whenLoaded('mainMedia')),
            'photos' => MediaResource::collection($this->when(
                $this->relationLoaded('media'),
                fn () => $this->getMedia('photos'),
            )),
            'categories' => ShopCategoryResource::collection($this->whenLoaded('categories')),
            'stocks' => $stocks->map(fn ($stock) => [
                'id' => $stock->id,
                'color' => $stock->color,
                'size' => $stock->size,
                'price' => number_format((float) $stock->price, 2, '.', ''),
                'left' => (int) $stock->left,
            ])->values(),
        ];
    }
}
