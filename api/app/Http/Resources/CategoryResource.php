<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoryResource extends JsonResource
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
            'parent_id' => $this->parent_id,
            'parent' => self::make($this->whenLoaded('parent')),
            'main_media_id' => $this->main_media_id,
            'main_image' => MediaResource::make($this->whenLoaded('mainMedia')),
            'photos' => MediaResource::collection($this->when(
                $this->relationLoaded('media'),
                fn () => $this->getMedia('photos'),
            )),
        ];
    }
}
