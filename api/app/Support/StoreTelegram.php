<?php

namespace App\Support;

use App\Models\MerchantAiSettings;
use App\Models\Store;
use App\Services\Ai\PhotoInput;
use App\Services\Ai\StoreSalesAgent;
use App\Services\Ai\VoiceInput;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class StoreTelegram
{
    public const OPEN_SHOP = 'Для початку роботи натисніть, будь ласка, кнопку "Магазин" біля поля вводу тексту.';

    public const WELCOME = 'Ласкаво просимо до Будинку Тканин 🏡✨. '.self::OPEN_SHOP;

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

        $chatId = (int) $chatId;
        $message = is_array($update['message'] ?? null) ? $update['message'] : [];
        $text = trim((string) ($message['text'] ?? $message['caption'] ?? ''));
        $voice = $message['voice'] ?? $message['audio'] ?? null;
        $photos = app(PhotoInput::class)->filesFromMessage($message);
        $settings = self::aiSettings($store);

        if (! $settings instanceof MerchantAiSettings || ! $settings->isReady()) {
            self::sendMessage($store, $chatId, self::WELCOME);

            return;
        }

        if ($text === '' && ! is_array($voice) && $photos === []) {
            self::sendMessage($store, $chatId, 'Надішліть текст, голосове або до 3 фото — підкажу по товарах і допоможу обрати.');

            return;
        }

        if (in_array(mb_strtolower($text), ['/start', '/help'], true)) {
            self::sendMessage($store, $chatId, self::aiWelcome($store));

            return;
        }

        $groupId = $message['media_group_id'] ?? null;

        if ($photos !== [] && is_string($groupId) && $groupId !== '') {
            if (! StorePhotoAlbum::remember($store->id, $chatId, $groupId, $photos, $text)) {
                self::sendMessage($store, $chatId, self::photoLimitMessage());
            }

            return;
        }

        if ($photos !== []) {
            self::answerPhotos($store, $chatId, $photos, $text);

            return;
        }

        self::sendChatAction($store, $chatId);

        if ($text === '' && is_array($voice)) {
            try {
                $text = app(VoiceInput::class)->understand($store, $settings, $voice);
            } catch (\Throwable $exception) {
                Log::warning('Store voice input failed.', [
                    'store_id' => $store->id,
                    'message' => $exception->getMessage(),
                ]);
                $tooLong = str_contains($exception->getMessage(), 'too long');
                self::sendMessage(
                    $store,
                    $chatId,
                    $tooLong
                        ? 'Голосове занадто довге. Надішліть коротше повідомлення або напишіть текстом.'
                        : 'Не вдалося розпізнати голосове. Спробуйте ще раз або напишіть текстом.',
                );

                return;
            }
        }

        self::answerText($store, $settings, $chatId, $text);
    }

    /**
     * @param  list<array{file_id: string, mime: string}>  $files
     */
    public static function answerPhotos(Store $store, int $chatId, array $files, string $caption = ''): void
    {
        $settings = self::aiSettings($store);

        if (! $settings instanceof MerchantAiSettings || ! $settings->isReady()) {
            self::sendMessage($store, $chatId, self::WELCOME);

            return;
        }

        $limit = max(1, (int) config('ai.photo_limit', 3));
        $extra = count($files) > $limit;
        $files = array_slice($files, 0, $limit);

        if ($extra) {
            self::sendMessage($store, $chatId, self::photoLimitMessage());
        }

        self::sendChatAction($store, $chatId);

        try {
            $images = app(PhotoInput::class)->download($store, $files);
        } catch (\Throwable $exception) {
            Log::warning('Store photo input failed.', [
                'store_id' => $store->id,
                'message' => $exception->getMessage(),
            ]);
            self::sendMessage($store, $chatId, 'Не вдалося відкрити фото. Надішліть його ще раз або опишіть тканину текстом.');

            return;
        }

        $userText = $caption !== ''
            ? $caption
            : 'Клієнт надіслав фото тканини. Підбери схожі товари з каталогу.';

        self::answerText($store, $settings, $chatId, $userText, $images, $caption);
    }

    public static function photoLimitMessage(): string
    {
        return 'Можна надіслати до 3 фото за раз. Я переглянув лише перші 3.';
    }

    /**
     * @param  list<array{media_type: string, data: string}>  $images
     */
    private static function answerText(
        Store $store,
        MerchantAiSettings $settings,
        int $chatId,
        string $text,
        array $images = [],
        ?string $searchFallback = null,
    ): void {
        try {
            $reply = app(StoreSalesAgent::class)->reply($store, $settings, $chatId, $text, $images, $searchFallback);
        } catch (\Throwable $exception) {
            Log::warning('Store AI reply failed.', [
                'store_id' => $store->id,
                'message' => $exception->getMessage(),
            ]);
            self::sendMessage($store, $chatId, 'Зараз не можу відповісти. Спробуйте ще раз або відкрийте магазин.');

            return;
        }

        $cardLimit = (int) config('ai.search_limit', 8);
        $products = array_slice($reply['products'], 0, $cardLimit);

        self::sendMessage($store, $chatId, $reply['text'], null, $products !== []);

        foreach ($products as $product) {
            self::sendProductCard($store, $chatId, $product);
        }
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

    private static function aiSettings(Store $store): ?MerchantAiSettings
    {
        $store->loadMissing('merchant.aiSettings');

        $settings = $store->merchant?->aiSettings;

        return $settings instanceof MerchantAiSettings ? $settings : null;
    }

    private static function aiWelcome(Store $store): string
    {
        return 'Вітаю! Я консультант магазину '.$store->name.".\n\n"
            .'Пишіть сюди, надішліть голосове або до 3 фото — допоможу обрати товар, підкажу наявність, ціни та доставку.'."\n"
            .'Або відкрийте каталог самі: натисніть кнопку «Магазин» біля поля вводу тексту.';
    }

    /**
     * @param  array<string, mixed>  $product
     */
    private static function sendProductCard(Store $store, int $chatId, array $product): void
    {
        $currency = $store->merchant?->settings?->currency ?: 'UAH';
        $price = filled($product['price'] ?? null) ? $product['price'].' '.$currency : 'ціна за запитом';
        $stock = ! empty($product['in_stock']) ? 'в наявності' : 'немає в наявності';
        $name = (string) ($product['name'] ?? 'Товар');
        $caption = trim($name."\n".$price.' · '.$stock);
        $keyboard = self::productKeyboard($store, (int) ($product['id'] ?? 0));
        $photo = $product['image_url'] ?? null;
        $html = '<h3>'.htmlspecialchars($name, ENT_QUOTES | ENT_HTML5, 'UTF-8').'</h3>';

        if (is_string($photo) && preg_match('#^https?://#i', $photo) === 1) {
            $html .= '<figure><img src="'.htmlspecialchars($photo, ENT_QUOTES | ENT_HTML5, 'UTF-8').'"/>'
                .'<figcaption>'.htmlspecialchars($price.' · '.$stock, ENT_QUOTES | ENT_HTML5, 'UTF-8').'</figcaption></figure>';
        }

        $html .= self::productTable($product, $currency, $price, $stock);

        if (self::sendRichMessage($store, $chatId, $html, $keyboard)) {
            return;
        }

        Log::warning('Store product card rich message failed.', [
            'store_id' => $store->id,
            'product_id' => $product['id'] ?? null,
        ]);

        if (is_string($photo) && $photo !== '') {
            $response = Http::asJson()->post(self::apiUrl(self::token($store), 'sendPhoto'), [
                'chat_id' => $chatId,
                'photo' => $photo,
                'caption' => mb_substr($caption, 0, 1024),
                'reply_markup' => $keyboard,
            ]);

            if ($response->successful() && $response->json('ok') === true) {
                return;
            }
        }

        self::sendPlainMessage($store, $chatId, $caption, $keyboard);
    }

    /**
     * @param  array<string, mixed>  $product
     */
    private static function productTable(array $product, string $currency, string $price, string $stock): string
    {
        $variants = is_array($product['variants'] ?? null) ? $product['variants'] : [];

        if ($variants === []) {
            return '<table bordered striped><tr><th>Ціна</th><th>Наявність</th></tr><tr><td>'
                .htmlspecialchars($price, ENT_QUOTES | ENT_HTML5, 'UTF-8').'</td><td>'
                .htmlspecialchars($stock, ENT_QUOTES | ENT_HTML5, 'UTF-8').'</td></tr></table>';
        }

        $html = '<table bordered striped><tr><th>Колір</th><th>Розмір</th><th>Ціна</th><th>Залишок</th></tr>';

        foreach (array_slice($variants, 0, 12) as $variant) {
            if (! is_array($variant)) {
                continue;
            }

            $color = filled($variant['color'] ?? null) ? (string) $variant['color'] : '—';
            $size = filled($variant['size'] ?? null) ? (string) $variant['size'] : '—';
            $variantPrice = filled($variant['price'] ?? null) ? $variant['price'].' '.$currency : $price;
            $left = (string) (int) ($variant['left'] ?? 0);

            $html .= '<tr><td>'.htmlspecialchars($color, ENT_QUOTES | ENT_HTML5, 'UTF-8').'</td><td>'
                .htmlspecialchars($size, ENT_QUOTES | ENT_HTML5, 'UTF-8').'</td><td>'
                .htmlspecialchars($variantPrice, ENT_QUOTES | ENT_HTML5, 'UTF-8').'</td><td>'
                .htmlspecialchars($left, ENT_QUOTES | ENT_HTML5, 'UTF-8').'</td></tr>';
        }

        return $html.'</table>';
    }

    /**
     * @return array<string, mixed>|null
     */
    private static function productKeyboard(Store $store, int $productId): ?array
    {
        $bot = $store->telegram_bot_name;

        if (! is_string($bot) || $bot === '' || $productId < 1) {
            return null;
        }

        return [
            'inline_keyboard' => [[
                [
                    'text' => 'Відкрити товар',
                    'url' => 'https://t.me/'.$bot.'?startapp=product_'.$productId,
                ],
            ]],
        ];
    }

    /**
     * @param  array<string, mixed>|null  $keyboard
     */
    private static function sendMessage(Store $store, int $chatId, string $text, ?array $keyboard = null, bool $stripCatalog = false): void
    {
        $html = $stripCatalog
            ? TelegramRichHtml::fromConsultantText($text)
            : TelegramRichHtml::fromText($text);

        if (self::sendRichMessage($store, $chatId, $html, $keyboard)) {
            return;
        }

        self::sendPlainMessage($store, $chatId, strip_tags($stripCatalog ? TelegramRichHtml::fromConsultantText($text) : $text), $keyboard);
    }

    /**
     * @param  array<string, mixed>|null  $keyboard
     */
    private static function sendRichMessage(Store $store, int $chatId, string $html, ?array $keyboard = null): bool
    {
        $payload = [
            'chat_id' => $chatId,
            'rich_message' => [
                'html' => mb_substr($html, 0, 32768),
            ],
        ];

        if ($keyboard !== null) {
            $payload['reply_markup'] = $keyboard;
        }

        $response = Http::asJson()->post(self::apiUrl(self::token($store), 'sendRichMessage'), $payload);

        if ($response->successful() && $response->json('ok') === true) {
            return true;
        }

        Log::warning('Store rich message failed.', [
            'store_id' => $store->id,
            'description' => $response->json('description'),
        ]);

        return false;
    }

    /**
     * @param  array<string, mixed>|null  $keyboard
     */
    private static function sendPlainMessage(Store $store, int $chatId, string $text, ?array $keyboard = null): void
    {
        $payload = [
            'chat_id' => $chatId,
            'text' => mb_substr($text, 0, 4096),
        ];

        if ($keyboard !== null) {
            $payload['reply_markup'] = $keyboard;
        }

        Http::asJson()->post(self::apiUrl(self::token($store), 'sendMessage'), $payload);
    }

    private static function sendChatAction(Store $store, int $chatId): void
    {
        Http::asJson()->post(self::apiUrl(self::token($store), 'sendChatAction'), [
            'chat_id' => $chatId,
            'action' => 'typing',
        ]);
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
