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
            'model' => AiProvider::resolveModel((string) $settings->model),
            'voice_model' => AiProvider::resolveModel(filled($settings->voice_model)
                ? (string) $settings->voice_model
                : ($settings->provider instanceof AiProvider
                    ? $settings->provider->defaultVoiceModel()
                    : AiProvider::OpenAi->defaultVoiceModel())),
            'api_key_set' => filled($settings->api_key),
            'instructions' => $settings->instructions,
            'products_count' => $products,
            'indexed_count' => $indexed,
            'ready' => $settings->isReady(),
        ];
    }
}
