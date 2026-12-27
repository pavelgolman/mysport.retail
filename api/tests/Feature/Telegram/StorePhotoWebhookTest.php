<?php

namespace Tests\Feature\Telegram;

use App\Jobs\ProcessStorePhotoAlbum;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use App\Support\StoreTelegram;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class StorePhotoWebhookTest extends TestCase
{
    use RefreshDatabase;

    public function test_single_photo_is_sent_to_the_consultant(): void
    {
        $this->fakePhotoApis('Є зелений шовк.');

        $store = $this->readyStore();
        $this->seedProduct($store, 'Шовк зелений');

        $this->postPhoto($store, 'photo-1')->assertOk();

        Http::assertSent(function ($request) {
            $content = data_get($request, 'messages.1.content');

            return str_contains($request->url(), 'api.openai.com/v1/chat/completions')
                && ($request['model'] ?? '') === 'gpt-6-luna'
                && ($request['reasoning_effort'] ?? '') === 'none'
                && is_array($content)
                && collect($content)->contains(fn ($part) => ($part['type'] ?? '') === 'image_url');
        });

        Http::assertSent(function ($request) {
            return str_contains($request->url(), '/sendRichMessage')
                && str_contains((string) data_get($request, 'rich_message.html', ''), 'Є зелений шовк.');
        });
    }

    public function test_album_with_more_than_three_photos_keeps_three_and_warns(): void
    {
        config(['ai.photo_album_wait_ms' => 0]);
        Bus::fake([ProcessStorePhotoAlbum::class]);
        $this->fakePhotoApis('Ось схожі тканини.');

        $store = $this->readyStore();

        foreach (['photo-1', 'photo-2', 'photo-3', 'photo-4'] as $index => $fileId) {
            $this->postPhoto($store, $fileId, 'album-1', $index === 0 ? 'зелений шовк' : null, $index + 1)->assertOk();
        }

        Bus::assertDispatched(ProcessStorePhotoAlbum::class);

        (new ProcessStorePhotoAlbum($store->id, 555, 'album-1'))->handle();

        Http::assertSent(function ($request) {
            return str_contains($request->url(), '/sendRichMessage')
                && str_contains((string) data_get($request, 'rich_message.html', ''), 'Можна надіслати до 3 фото за раз');
        });

        Http::assertSent(function ($request) {
            $content = data_get($request, 'messages.1.content');
            $images = is_array($content)
                ? collect($content)->where('type', 'image_url')->count()
                : 0;

            return str_contains($request->url(), 'api.openai.com/v1/chat/completions')
                && $images === 3
                && str_contains((string) data_get(collect($content)->firstWhere('type', 'text'), 'text', ''), 'зелений шовк');
        });
    }

    private function fakePhotoApis(string $reply): void
    {
        Http::fake(function ($request) use ($reply) {
            if (str_contains($request->url(), '/getFile')) {
                return Http::response([
                    'ok' => true,
                    'result' => ['file_path' => 'photos/file_1.jpg'],
                ]);
            }

            if (str_contains($request->url(), '/file/bot')) {
                return Http::response('jpeg-bytes', 200);
            }

            if (str_contains($request->url(), 'api.openai.com/v1/chat/completions')) {
                return Http::response([
                    'choices' => [[
                        'message' => [
                            'role' => 'assistant',
                            'content' => $reply,
                        ],
                    ]],
                ]);
            }

            return Http::response(['ok' => true, 'result' => []], 200);
        });
    }

    private function readyStore(): Store
    {
        $store = Store::factory()->create([
            'name' => 'Будинок Тканин',
            'telegram_bot_name' => 'BudynokTkanynBot',
            'telegram_bot_token' => '123:STORE-TOKEN',
        ]);

        $store->merchant->aiSettings->forceFill([
            'enabled' => true,
            'provider' => 'openai',
            'model' => 'gpt-6-luna',
            'voice_model' => 'gpt-6-luna',
            'api_key' => 'sk-test',
        ])->save();

        return $store->fresh(['merchant.aiSettings', 'merchant.settings']);
    }

    private function seedProduct(Store $store, string $name): void
    {
        $product = Product::factory()->create([
            'store_id' => $store->id,
            'name' => $name,
            'description' => 'Тканина',
        ]);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'price' => 250,
            'quantity' => 4,
            'sold' => 0,
        ]);
    }

    private function postPhoto(Store $store, string $fileId, ?string $groupId = null, ?string $caption = null, int $updateId = 1)
    {
        $message = [
            'message_id' => 10 + $updateId,
            'chat' => ['id' => 555, 'type' => 'private'],
            'photo' => [
                ['file_id' => $fileId.'-small', 'width' => 90, 'height' => 90],
                ['file_id' => $fileId, 'width' => 800, 'height' => 800],
            ],
        ];

        if ($groupId !== null) {
            $message['media_group_id'] = $groupId;
        }

        if ($caption !== null) {
            $message['caption'] = $caption;
        }

        return $this->withHeaders([
            'X-Telegram-Bot-Api-Secret-Token' => StoreTelegram::webhookSecret($store),
        ])->postJson("/api/telegram/stores/{$store->id}/webhook", [
            'update_id' => $updateId,
            'message' => $message,
        ]);
    }
}
