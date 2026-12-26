<?php

namespace App\Support;

use App\Models\Store;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class StoreTelegram
{
    public const WELCOME = 'Ласкаво просимо до Будинку Тканин 🏡✨. Для початку роботи натисніть, будь ласка, кнопку "Магазин" біля поля вводу тексту.';

    public static function findStoreByBotName(string $bot): ?Store
    {
        return Store::query()
            ->whereRaw('lower(telegram_bot_name) = ?', [strtolower($bot)])
            ->first();
    }

    public static function webhookUrl(Store $store): string
    {
        return rtrim((string) config('app.url'), '/').'/api/telegram/stores/'.$store->id.'/webhook';
    }

    public static function webhookSecret(Store $store): string
    {
        return substr(hash_hmac('sha256', 'store-webhook-'.$store->id, (string) config('app.key')), 0, 32);
    }

    /**
     * @return array<string, mixed>
     */
    public static function registerWebhook(Store $store): array
    {
        $token = self::token($store);

        $response = Http::asJson()->post(self::apiUrl($token, 'setWebhook'), [
            'url' => self::webhookUrl($store),
            'secret_token' => self::webhookSecret($store),
            'allowed_updates' => ['message'],
        ]);

        self::assertOk($response, 'webhook');

        return self::webhookInfo($store);
    }

    /**
     * @return array<string, mixed>
     */
    public static function webhookInfo(Store $store): array
    {
        $token = self::token($store);
        $response = Http::get(self::apiUrl($token, 'getWebhookInfo'));
        self::assertOk($response, 'webhook');

        $result = $response->json('result');

        return [
            'url' => is_array($result) ? ($result['url'] ?? '') : '',
            'pending_update_count' => is_array($result) ? (int) ($result['pending_update_count'] ?? 0) : 0,
            'last_error_message' => is_array($result) ? ($result['last_error_message'] ?? null) : null,
            'last_error_date' => is_array($result) ? ($result['last_error_date'] ?? null) : null,
            'expected_url' => self::webhookUrl($store),
        ];
    }

    /**
     * @param  array<string, mixed>  $update
     */
    public static function handleUpdate(Store $store, array $update): void
    {
        $chatId = data_get($update, 'message.chat.id');

        if (! is_numeric($chatId)) {
            return;
        }

        $token = self::token($store);

        Http::asJson()->post(self::apiUrl($token, 'sendMessage'), [
            'chat_id' => (int) $chatId,
            'text' => self::WELCOME,
        ]);
    }

    public static function token(Store $store): string
    {
        $token = $store->telegram_bot_token;

        if (! is_string($token) || trim($token) === '') {
            throw ValidationException::withMessages([
                'telegram_bot_token' => ['Telegram bot token is missing.'],
            ]);
        }

        return $token;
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
