<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'store_id' => $this->store_id,
            'name' => $this->name,
            'description' => $this->description,
            'is_active' => $this->is_active,
            'main_media_id' => $this->main_media_id,
            'main_image' => MediaResource::make($this->whenLoaded('mainMedia')),
            'photos' => MediaResource::collection($this->when(
                $this->relationLoaded('media'),
                fn () => $this->getMedia('photos'),
            )),
            'categories' => CategoryResource::collection($this->whenLoaded('categories')),
            'category_ids' => $this->whenLoaded(
                'categories',
                fn () => $this->categories->pluck('id')->values(),
            ),
        ];
    }
}
