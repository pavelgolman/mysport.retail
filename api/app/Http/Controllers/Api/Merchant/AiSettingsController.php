<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Enums\AiProvider;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\UpdateAiSettingsRequest;
use App\Http\Resources\MerchantAiSettingsResource;
use App\Models\Merchant;
use App\Models\MerchantAiSettings;
use App\Services\Ai\ProductKnowledge;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class AiSettingsController extends Controller
{
    public function show(): MerchantAiSettingsResource
    {
        return MerchantAiSettingsResource::make($this->settings()->load('merchant.stores'));
    }

    public function update(UpdateAiSettingsRequest $request): MerchantAiSettingsResource
    {
        $settings = $this->settings();
        $payload = $request->validated();

        if (array_key_exists('api_key', $payload) && ! filled($payload['api_key'])) {
            unset($payload['api_key']);
        }

        if (isset($payload['provider']) && ! isset($payload['model']) && $payload['provider'] !== $settings->provider?->value) {
            $payload['model'] = AiProvider::from($payload['provider'])->defaultModel();
        }

        if (isset($payload['provider']) && ! isset($payload['voice_model']) && $payload['provider'] !== $settings->provider?->value) {
            $payload['voice_model'] = AiProvider::from($payload['provider'])->defaultVoiceModel();
        }

        if (isset($payload['model']) && is_string($payload['model'])) {
            $payload['model'] = AiProvider::resolveModel($payload['model']);
        }

        if (isset($payload['voice_model']) && is_string($payload['voice_model'])) {
            $payload['voice_model'] = AiProvider::resolveModel($payload['voice_model']);
        }

        $settings->fill($payload);

        if ($settings->enabled && ! filled($settings->api_key)) {
            throw ValidationException::withMessages([
                'api_key' => ['API key is required to enable the AI consultant.'],
            ]);
        }

        if ($settings->enabled && ! filled($settings->model)) {
            throw ValidationException::withMessages([
                'model' => ['Model is required to enable the AI consultant.'],
            ]);
        }

        $settings->save();

        return MerchantAiSettingsResource::make($settings->refresh()->load('merchant.stores'));
    }

    public function index(ProductKnowledge $knowledge): JsonResponse
    {
        $settings = $this->settings()->load('merchant.stores');

        $indexed = 0;
        $skipped = 0;
        $products = 0;

        foreach ($settings->merchant->stores as $store) {
            $result = $knowledge->indexStore($store, $settings);
            $indexed += $result['indexed'];
            $skipped += $result['skipped'];
            $products += $result['products'];
        }

        return response()->json([
            'indexed' => $indexed,
            'skipped' => $skipped,
            'products' => $products,
            'settings' => MerchantAiSettingsResource::make($settings->refresh()->load('merchant.stores')),
        ]);
    }

    private function settings(): MerchantAiSettings
    {
        $merchant = Merchant::query()->findOrFail(MerchantStore::merchantId());

        return $merchant->aiSettings()->firstOrCreate([], MerchantAiSettings::defaults());
    }
}
