<?php

namespace App\Support;

use App\Models\Settings;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class BusinessTelegram
{
    public static function webhookUrl(): string
    {
        return rtrim((string) config('app.url'), '/').'/api/telegram/business/webhook';
    }

    public static function webhookSecret(): string
    {
        return substr(hash_hmac('sha256', 'business-webhook', (string) config('app.key')), 0, 32);
    }

    /**
     * @return array<string, mixed>
     */
    public static function registerWebhook(): array
    {
        $token = self::token();

        $response = Http::asJson()->post(self::apiUrl($token, 'setWebhook'), [
            'url' => self::webhookUrl(),
            'secret_token' => self::webhookSecret(),
            'allowed_updates' => ['message'],
        ]);

        self::assertOk($response, 'webhook');

        return self::webhookInfo();
    }

    /**
     * @return array<string, mixed>
     */
    public static function webhookInfo(): array
    {
        $token = self::token();
        $response = Http::get(self::apiUrl($token, 'getWebhookInfo'));
        self::assertOk($response, 'webhook');

        $result = $response->json('result');

        return [
            'url' => is_array($result) ? ($result['url'] ?? '') : '',
            'pending_update_count' => is_array($result) ? (int) ($result['pending_update_count'] ?? 0) : 0,
            'last_error_message' => is_array($result) ? ($result['last_error_message'] ?? null) : null,
            'last_error_date' => is_array($result) ? ($result['last_error_date'] ?? null) : null,
            'expected_url' => self::webhookUrl(),
        ];
    }

    public static function token(): string
    {
        $token = Settings::current()->telegram_bot_token;

        if (! is_string($token) || trim($token) === '') {
            throw ValidationException::withMessages([
                'telegram_bot_token' => ['Telegram bot token is missing.'],
            ]);
        }

        return $token;
    }

    public static function botName(): ?string
    {
        $name = Settings::current()->telegram_bot_name;

        if (! is_string($name)) {
            return null;
        }

        $name = ltrim(trim($name), '@');

        if ($name === '' || preg_match('/^[A-Za-z0-9_]{3,64}$/', $name) !== 1) {
            return null;
        }

        return $name;
    }

    private static function apiUrl(string $token, string $method): string
    {
        return 'https://api.telegram.org/bot'.$token.'/'.$method;
    }

    private static function assertOk(Response $response, string $field): void
    {
        if ($response->successful() && $response->json('ok') === true) {
            return;
        }

        $description = $response->json('description');

        throw ValidationException::withMessages([
            $field => [is_string($description) && $description !== '' ? $description : 'Telegram request failed.'],
        ]);
    }
}
