<?php

namespace Tests\Feature\Merchant;

use App\Models\Merchant;
use App\Models\MerchantAiSettings;
use App\Models\MerchantUser;
use App\Models\Product;
use App\Models\ProductEmbedding;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AiSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_read_ai_settings(): void
    {
        $this->getJson('/api/merchant/ai')->assertUnauthorized();
    }

    public function test_merchant_can_read_default_ai_settings(): void
    {
        [$token] = $this->merchantAuth();

        $this->withToken($token)
            ->getJson('/api/merchant/ai')
            ->assertOk()
            ->assertJsonPath('enabled', false)
            ->assertJsonPath('provider', 'openai')
            ->assertJsonPath('model', 'gpt-6-luna')
            ->assertJsonPath('voice_model', 'gpt-6-luna')
            ->assertJsonPath('api_key_set', false)
            ->assertJsonMissingPath('api_key');
    }

    public function test_merchant_can_save_ai_settings_without_exposing_keys(): void
    {
        [$token, $merchant] = $this->merchantAuth();

        $this->withToken($token)
            ->putJson('/api/merchant/ai', [
                'enabled' => true,
                'provider' => 'anthropic',
                'model' => 'claude-sonnet-5-6',
                'voice_model' => 'claude-haiku-5-5',
                'api_key' => 'sk-ant-secret',
                'instructions' => 'Пропонуй тканини для штор.',
            ])
            ->assertOk()
            ->assertJsonPath('enabled', true)
            ->assertJsonPath('provider', 'anthropic')
            ->assertJsonPath('model', 'claude-sonnet-5-6')
            ->assertJsonPath('voice_model', 'claude-haiku-5-5')
            ->assertJsonPath('api_key_set', true)
            ->assertJsonPath('ready', true)
            ->assertJsonMissingPath('api_key')
            ->assertJsonMissingPath('embedding_api_key')
            ->assertJsonMissingPath('embedding_api_key_set');

        $settings = MerchantAiSettings::query()->find($merchant->id);
        $this->assertSame('sk-ant-secret', $settings?->api_key);
    }

    public function test_legacy_openai_mini_model_is_replaced_on_read_and_save(): void
    {
        [$token, $merchant] = $this->merchantAuth();
        $merchant->aiSettings->forceFill([
            'enabled' => true,
            'provider' => 'openai',
            'model' => 'gpt-4o-mini',
            'voice_model' => 'gpt-4o-mini',
            'api_key' => 'sk-openai',
        ])->save();

        $this->withToken($token)
            ->getJson('/api/merchant/ai')
            ->assertOk()
            ->assertJsonPath('model', 'gpt-6-luna')
            ->assertJsonPath('voice_model', 'gpt-6-luna');

        $this->withToken($token)
            ->putJson('/api/merchant/ai', [
                'enabled' => true,
                'provider' => 'openai',
                'model' => 'gpt-4o-mini',
                'voice_model' => 'gpt-4o-mini',
            ])
            ->assertOk()
            ->assertJsonPath('model', 'gpt-6-luna')
            ->assertJsonPath('voice_model', 'gpt-6-luna');

        $settings = $merchant->aiSettings()->first();
        $this->assertSame('gpt-6-luna', $settings?->model);
        $this->assertSame('gpt-6-luna', $settings?->voice_model);
    }

    public function test_retired_claude_model_is_replaced_on_read_and_save(): void
    {
        [$token, $merchant] = $this->merchantAuth();
        $merchant->aiSettings->forceFill([
            'enabled' => true,
            'provider' => 'anthropic',
            'model' => 'claude-sonnet-4-5',
            'api_key' => 'sk-ant-secret',
        ])->save();

        $this->withToken($token)
            ->getJson('/api/merchant/ai')
            ->assertOk()
            ->assertJsonPath('model', 'claude-sonnet-5-6');

        $this->withToken($token)
            ->putJson('/api/merchant/ai', [
                'enabled' => true,
                'provider' => 'anthropic',
                'model' => 'claude-sonnet-4-5',
            ])
            ->assertOk()
            ->assertJsonPath('model', 'claude-sonnet-5-6');

        $this->assertSame('claude-sonnet-5-6', $merchant->aiSettings()->first()?->model);
    }

    public function test_empty_api_key_keeps_the_stored_key(): void
    {
        [$token, $merchant] = $this->merchantAuth();
        $settings = $merchant->aiSettings;
        $settings->forceFill([
            'api_key' => 'sk-keep-me',
            'enabled' => true,
        ])->save();

        $this->withToken($token)
            ->putJson('/api/merchant/ai', [
                'enabled' => true,
                'api_key' => '',
                'instructions' => 'Оновлений текст',
            ])
            ->assertOk()
            ->assertJsonPath('api_key_set', true)
            ->assertJsonPath('instructions', 'Оновлений текст');

        $this->assertSame('sk-keep-me', $settings->fresh()->api_key);
    }

    public function test_cannot_enable_ai_without_api_key(): void
    {
        [$token] = $this->merchantAuth();

        $this->withToken($token)
            ->putJson('/api/merchant/ai', [
                'enabled' => true,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['api_key']);
    }

    public function test_merchant_can_index_products_with_openai_embeddings(): void
    {
        Http::fake([
            'https://api.openai.com/v1/embeddings' => Http::response([
                'data' => [
                    ['index' => 0, 'embedding' => [0.1, 0.2, 0.3]],
                ],
            ]),
        ]);

        [$token, $merchant, $store] = $this->merchantAuth();
        $merchant->aiSettings->forceFill([
            'enabled' => true,
            'api_key' => 'sk-openai',
        ])->save();
        $product = Product::factory()->create([
            'store_id' => $store->id,
            'name' => 'Льон натуральний',
            'description' => 'Тканина для штор',
        ]);

        $this->withToken($token)
            ->postJson('/api/merchant/ai/index')
            ->assertOk()
            ->assertJsonPath('products', 1)
            ->assertJsonPath('settings.indexed_count', 1);

        $this->assertDatabaseHas('product_embeddings', [
            'product_id' => $product->id,
            'store_id' => $store->id,
            'merchant_id' => $merchant->id,
        ]);

        $this->assertSame([0.1, 0.2, 0.3], ProductEmbedding::query()->where('product_id', $product->id)->first()?->embedding);
    }

    public function test_merchant_can_index_products_locally_without_openai_key(): void
    {
        Http::fake();

        [$token, $merchant, $store] = $this->merchantAuth();
        $merchant->aiSettings->forceFill([
            'enabled' => true,
            'provider' => 'anthropic',
            'model' => 'claude-sonnet-5-6',
            'api_key' => 'sk-ant-secret',
        ])->save();
        $product = Product::factory()->create([
            'store_id' => $store->id,
            'name' => 'Льон натуральний',
            'description' => 'Тканина для штор',
        ]);

        $this->withToken($token)
            ->postJson('/api/merchant/ai/index')
            ->assertOk()
            ->assertJsonPath('products', 1)
            ->assertJsonPath('settings.indexed_count', 1)
            ->assertJsonPath('settings.provider', 'anthropic');

        $embedding = ProductEmbedding::query()->where('product_id', $product->id)->first();
        $this->assertSame('local-hash-v1', $embedding?->model);
        $this->assertCount(256, $embedding?->embedding ?? []);
        Http::assertNothingSent();
    }

    public function test_claude_does_not_use_a_second_openai_key_for_index(): void
    {
        Http::fake();

        [$token, $merchant, $store] = $this->merchantAuth();
        $merchant->aiSettings->forceFill([
            'enabled' => true,
            'provider' => 'anthropic',
            'model' => 'claude-sonnet-5-6',
            'api_key' => 'sk-ant-secret',
            'embedding_api_key' => 'sk-openai-embed',
        ])->save();
        Product::factory()->create([
            'store_id' => $store->id,
            'name' => 'Льон натуральний',
            'description' => 'Тканина для штор',
        ]);

        $this->withToken($token)
            ->postJson('/api/merchant/ai/index')
            ->assertOk()
            ->assertJsonPath('products', 1);

        $this->assertSame('local-hash-v1', ProductEmbedding::query()->first()?->model);
        Http::assertNothingSent();
    }

    /**
     * @return array{0: string, 1: Merchant, 2: Store}
     */
    private function merchantAuth(): array
    {
        $merchant = Merchant::factory()->create();
        $user = MerchantUser::factory()->create(['merchant_id' => $merchant->id]);
        $store = Store::factory()->create(['merchant_id' => $merchant->id]);

        $token = $this->postJson('/api/merchant/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('access_token');

        return [$token, $merchant, $store];
    }
}
