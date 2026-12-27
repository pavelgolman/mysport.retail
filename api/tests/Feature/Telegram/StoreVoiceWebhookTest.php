<?php

namespace Tests\Feature\Telegram;

use App\Models\Store;
use App\Support\StoreTelegram;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Process;
use Tests\TestCase;

class StoreVoiceWebhookTest extends TestCase
{
    use RefreshDatabase;

    public function test_openai_voice_message_is_transcribed_analyzed_and_answered(): void
    {
        Http::fake(function ($request) {
            if (str_contains($request->url(), '/getFile')) {
                return Http::response([
                    'ok' => true,
                    'result' => ['file_path' => 'voice/file_1.oga'],
                ]);
            }

            if (str_contains($request->url(), '/file/bot')) {
                return Http::response('ogg-bytes', 200);
            }

            if (str_contains($request->url(), 'api.openai.com/v1/audio/transcriptions')) {
                return Http::response(['text' => 'покажіть льон']);
            }

            if (str_contains($request->url(), 'api.openai.com/v1/chat/completions')) {
                $messages = $request['messages'] ?? [];
                $system = (string) (collect($messages)->firstWhere('role', 'system')['content'] ?? '');

                if (str_contains($system, 'голосове повідомлення')) {
                    return Http::response([
                        'choices' => [[
                            'message' => [
                                'role' => 'assistant',
                                'content' => 'Покажіть льон',
                            ],
                        ]],
                    ]);
                }

                return Http::response([
                    'choices' => [[
                        'message' => [
                            'role' => 'assistant',
                            'content' => 'Є льон натуральний.',
                        ],
                    ]],
                ]);
            }

            return Http::response(['ok' => true, 'result' => []], 200);
        });

        $store = $this->readyStore('openai', 'gpt-6-luna', 'gpt-6-luna', 'sk-openai');

        $this->postVoice($store)->assertOk();

        Http::assertSent(function ($request) {
            return str_contains($request->url(), 'api.openai.com/v1/audio/transcriptions')
                && str_contains($request->body(), 'filename="voice.ogg"');
        });

        Http::assertSent(function ($request) {
            return str_contains($request->url(), 'api.openai.com/v1/chat/completions')
                && ($request['model'] ?? '') === 'gpt-6-luna'
                && ($request['reasoning_effort'] ?? '') === 'none';
        });

        Http::assertSent(function ($request) {
            return str_contains($request->url(), '/sendRichMessage')
                && str_contains((string) data_get($request, 'rich_message.html', ''), 'Є льон натуральний.');
        });
    }

    public function test_claude_voice_message_uses_the_cheap_voice_model(): void
    {
        $model = sys_get_temp_dir().'/ggml-tiny-test.bin';
        file_put_contents($model, 'model');
        config([
            'ai.whisper_binary' => 'whisper-cli',
            'ai.whisper_model' => $model,
            'ai.ffmpeg_binary' => 'ffmpeg',
        ]);

        Process::fake([
            '*' => Process::result(output: "Покажіть льон\n"),
        ]);

        Http::fake(function ($request) {
            if (str_contains($request->url(), '/getFile')) {
                return Http::response([
                    'ok' => true,
                    'result' => ['file_path' => 'voice/file_1.oga'],
                ]);
            }

            if (str_contains($request->url(), '/file/bot')) {
                return Http::response('ogg-bytes', 200);
            }

            if (str_contains($request->url(), 'api.anthropic.com/v1/messages')) {
                $system = (string) ($request['system'] ?? '');

                if (str_contains($system, 'голосове повідомлення')) {
                    return Http::response([
                        'content' => [[
                            'type' => 'text',
                            'text' => 'Покажіть льон',
                        ]],
                    ]);
                }

                return Http::response([
                    'content' => [[
                        'type' => 'text',
                        'text' => 'Є льон натуральний.',
                    ]],
                ]);
            }

            return Http::response(['ok' => true, 'result' => []], 200);
        });

        $store = $this->readyStore('anthropic', 'claude-sonnet-5-6', 'claude-haiku-5-5', 'sk-ant');

        $this->postVoice($store)->assertOk();

        Http::assertSent(function ($request) {
            return str_contains($request->url(), 'api.anthropic.com/v1/messages')
                && ($request['model'] ?? '') === 'claude-haiku-5-5';
        });

        Http::assertSent(function ($request) {
            return str_contains($request->url(), 'api.anthropic.com/v1/messages')
                && ($request['model'] ?? '') === 'claude-sonnet-5-6';
        });

        Http::assertSent(function ($request) {
            return str_contains($request->url(), '/sendRichMessage')
                && str_contains((string) data_get($request, 'rich_message.html', ''), 'Є льон натуральний.');
        });
    }

    public function test_too_long_voice_asks_to_write_instead(): void
    {
        Http::fake([
            'https://api.telegram.org/*' => Http::response(['ok' => true, 'result' => []], 200),
        ]);

        $store = $this->readyStore('openai', 'gpt-6-luna', 'gpt-6-luna', 'sk-openai');

        $this->postVoice($store, 180)->assertOk();

        Http::assertSent(function ($request) {
            return str_contains($request->url(), '/sendRichMessage')
                && str_contains((string) data_get($request, 'rich_message.html', ''), 'Голосове занадто довге');
        });
    }

    private function readyStore(string $provider, string $model, string $voiceModel, string $apiKey): Store
    {
        $store = Store::factory()->create([
            'name' => 'Будинок Тканин',
            'telegram_bot_name' => 'BudynokTkanynBot',
            'telegram_bot_token' => '123:STORE-TOKEN',
        ]);

        $store->merchant->aiSettings->forceFill([
            'enabled' => true,
            'provider' => $provider,
            'model' => $model,
            'voice_model' => $voiceModel,
            'api_key' => $apiKey,
        ])->save();

        return $store->fresh(['merchant.aiSettings', 'merchant.settings']);
    }

    private function postVoice(Store $store, int $duration = 3)
    {
        return $this->withHeaders([
            'X-Telegram-Bot-Api-Secret-Token' => StoreTelegram::webhookSecret($store),
        ])->postJson("/api/telegram/stores/{$store->id}/webhook", [
            'update_id' => 1,
            'message' => [
                'message_id' => 10,
                'chat' => ['id' => 555, 'type' => 'private'],
                'voice' => [
                    'file_id' => 'voice-file',
                    'duration' => $duration,
                    'mime_type' => 'audio/ogg',
                ],
            ],
        ]);
    }
}
