<?php

namespace App\Http\Resources;

use App\Enums\AiProvider;
use App\Models\MerchantAiSettings;
use App\Models\Product;
use App\Models\ProductEmbedding;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MerchantAiSettingsResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var MerchantAiSettings $settings */
        $settings = $this->resource;
        $storeIds = $settings->merchant?->stores()->pluck('id') ?? collect();
        $products = Product::query()->whereIn('store_id', $storeIds)->count();
        $indexed = ProductEmbedding::query()->where('merchant_id', $settings->merchant_id)->count();

        return [
            'enabled' => (bool) $settings->enabled,
            'provider' => $settings->provider instanceof AiProvider ? $settings->provider->value : (string) $settings->provider,
            'model' => $settings->model,
            'api_key_set' => filled($settings->api_key),
            'embedding_api_key_set' => filled($settings->embedding_api_key),
            'can_embed' => $settings->canEmbed(),
            'instructions' => $settings->instructions,
            'products_count' => $products,
            'indexed_count' => $indexed,
            'ready' => $settings->isReady(),
        ];
    }
}
