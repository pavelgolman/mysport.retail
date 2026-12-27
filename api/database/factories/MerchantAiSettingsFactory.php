<?php

namespace Database\Factories;

use App\Enums\AiProvider;
use App\Models\Merchant;
use App\Models\MerchantAiSettings;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MerchantAiSettings>
 */
class MerchantAiSettingsFactory extends Factory
{
    protected $model = MerchantAiSettings::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $merchantId = Merchant::withoutEvents(
            fn () => Merchant::factory()->create()->id,
        );

        return [
            'merchant_id' => $merchantId,
            'enabled' => false,
            'provider' => AiProvider::OpenAi->value,
            'model' => AiProvider::OpenAi->defaultModel(),
            'voice_model' => AiProvider::OpenAi->defaultVoiceModel(),
            'api_key' => null,
            'embedding_api_key' => null,
            'instructions' => null,
        ];
    }

    public function ready(string $apiKey = 'sk-test-openai'): static
    {
        return $this->state(fn (array $attributes): array => [
            'enabled' => true,
            'provider' => AiProvider::OpenAi->value,
            'model' => AiProvider::OpenAi->defaultModel(),
            'voice_model' => AiProvider::OpenAi->defaultVoiceModel(),
            'api_key' => $apiKey,
        ]);
    }
}
