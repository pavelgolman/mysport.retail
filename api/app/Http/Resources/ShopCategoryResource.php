<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShopCategoryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'parent_id' => $this->parent_id,
            'main_image' => MediaResource::make($this->whenLoaded('mainMedia')),
            'products_count' => $this->when(isset($this->products_count), $this->products_count),
        ];
    }
}
