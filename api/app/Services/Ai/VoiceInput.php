<?php

namespace App\Services\Ai;

use App\Enums\AiProvider;
use App\Models\MerchantAiSettings;
use App\Models\Store;
use App\Support\StoreTelegram;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Str;
use RuntimeException;

class VoiceInput
{
    /**
     * @param  array<string, mixed>  $voice
     */
    public function understand(Store $store, MerchantAiSettings $settings, array $voice): string
    {
        $duration = (int) ($voice['duration'] ?? 0);
        $maxSeconds = (int) config('ai.voice_max_seconds', 120);

        if ($duration > $maxSeconds) {
            throw new RuntimeException('Voice message is too long.');
        }

        $fileId = $voice['file_id'] ?? null;

        if (! is_string($fileId) || $fileId === '') {
            throw new RuntimeException('Voice file is missing.');
        }

        $audio = $this->download($store, $fileId);
        $transcript = $this->transcribe($settings, $audio['contents'], $audio['filename']);

        if ($transcript === '') {
            throw new RuntimeException('Voice transcript is empty.');
        }

        return $this->analyze($settings, $transcript);
    }

    /**
     * @return array{contents: string, filename: string}
     */
    private function download(Store $store, string $fileId): array
    {
        $token = StoreTelegram::token($store);
        $meta = Http::timeout(30)->get('https://api.telegram.org/bot'.$token.'/getFile', [
            'file_id' => $fileId,
        ]);

        $path = $meta->json('result.file_path');

        if (! $meta->successful() || ! is_string($path) || $path === '') {
            throw new RuntimeException('Telegram voice file is unavailable.');
        }

        $file = Http::timeout(30)->get('https://api.telegram.org/file/bot'.$token.'/'.$path);

        if (! $file->successful() || $file->body() === '') {
            throw new RuntimeException('Telegram voice download failed.');
        }

        return [
            'contents' => $file->body(),
            'filename' => $this->openaiSafeFilename($path),
        ];
    }

    private function transcribe(MerchantAiSettings $settings, string $contents, string $filename): string
    {
        if ($settings->provider === AiProvider::OpenAi) {
            return $this->transcribeWithOpenAi($settings, $contents, $filename);
        }

        return $this->transcribeLocally($contents, $filename);
    }

    private function transcribeWithOpenAi(MerchantAiSettings $settings, string $contents, string $filename): string
    {
        $response = Http::withToken((string) $settings->api_key)
            ->timeout(60)
            ->attach('file', $contents, $filename)
            ->post('https://api.openai.com/v1/audio/transcriptions', [
                'model' => (string) config('ai.transcription_model', 'gpt-transcribe'),
            ]);

        if (! $response->successful()) {
            $message = $response->json('error.message');

            throw new RuntimeException(
                is_string($message) && $message !== ''
                    ? 'OpenAI transcription failed: '.$message
                    : 'OpenAI transcription failed.',
            );
        }

        return trim((string) $response->json('text'));
    }

    private function transcribeLocally(string $contents, string $filename): string
    {
        $whisper = $this->whisperBinary();
        $ffmpeg = (string) config('ai.ffmpeg_binary', 'ffmpeg');
        $model = (string) config('ai.whisper_model', '');

        if ($whisper === null || $model === '' || ! is_file($model)) {
            throw new RuntimeException('Local voice transcription is not configured.');
        }

        $directory = sys_get_temp_dir().'/retail-voice-'.Str::uuid();

        if (! mkdir($directory) && ! is_dir($directory)) {
            throw new RuntimeException('Cannot create a temp directory for voice.');
        }

        $source = $directory.'/'.$filename;
        $wav = $directory.'/voice.wav';

        try {
            file_put_contents($source, $contents);

            $converted = Process::timeout(30)->run([
                $ffmpeg, '-y', '-i', $source, '-ar', '16000', '-ac', '1', $wav,
            ]);

            if (! $converted->successful()) {
                throw new RuntimeException('Cannot convert the voice message.');
            }

            $result = Process::timeout(90)->run([
                $whisper, '-m', $model, '-f', is_file($wav) ? $wav : $source, '-l', 'auto', '-nt', '-np',
            ]);

            if (! $result->successful()) {
                throw new RuntimeException('Local voice transcription failed.');
            }

            return trim($result->output());
        } finally {
            foreach (glob($directory.'/*') ?: [] as $file) {
                @unlink($file);
            }

            @rmdir($directory);
        }
    }

    private function analyze(MerchantAiSettings $settings, string $transcript): string
    {
        $model = AiProvider::resolveModel(filled($settings->voice_model)
            ? (string) $settings->voice_model
            : ($settings->provider instanceof AiProvider
                ? $settings->provider->defaultVoiceModel()
                : AiProvider::OpenAi->defaultVoiceModel()));

        $client = match ($settings->provider) {
            AiProvider::Anthropic => new AnthropicClient((string) $settings->api_key, $model),
            default => new OpenAiClient((string) $settings->api_key, $model),
        };

        $result = $client->complete(
            'Ти розбираєш голосове повідомлення покупця. Поверни лише текст запиту українською, без лапок і пояснень. Якщо розшифровка вже зрозуміла, залиш її зміст.',
            [['role' => 'user', 'content' => $transcript]],
            [],
        );

        $text = trim($result['text']);

        return $text !== '' ? $text : $transcript;
    }

    private function openaiSafeFilename(string $path): string
    {
        $extension = strtolower((string) pathinfo($path, PATHINFO_EXTENSION));

        return match ($extension) {
            '', 'oga', 'opus' => 'voice.ogg',
            default => 'voice.'.$extension,
        };
    }

    private function whisperBinary(): ?string
    {
        $configured = trim((string) config('ai.whisper_binary', ''));

        if ($configured !== '') {
            return $configured;
        }

        foreach (['whisper-cli', 'whisper'] as $binary) {
            $found = Process::run(['which', $binary]);

            if ($found->successful() && trim($found->output()) !== '') {
                return trim($found->output());
            }
        }

        return null;
    }
}
