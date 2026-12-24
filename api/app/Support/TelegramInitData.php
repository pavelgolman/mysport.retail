<?php

namespace App\Support;

use Illuminate\Validation\ValidationException;

class TelegramInitData
{
    /**
     * @return array{id: int, first_name: string|null, last_name: string|null, username: string|null, language_code: string|null}
     */
    public static function userFrom(string $initData, ?string $botToken, bool $allowUnsigned): array
    {
        $pairs = self::pairs($initData);

        if ($pairs === []) {
            throw ValidationException::withMessages([
                'init_data' => ['Telegram init data is empty.'],
            ]);
        }

        if (is_string($botToken) && $botToken !== '') {
            self::assertValidHash($pairs, $botToken);
            self::assertFresh($pairs);
        } elseif (! $allowUnsigned) {
            abort(503, 'Telegram auth is not configured.');
        }

        $user = json_decode((string) ($pairs['user'] ?? ''), true);

        if (! is_array($user) || ! isset($user['id']) || ! is_numeric($user['id'])) {
            throw ValidationException::withMessages([
                'init_data' => ['Telegram user is missing.'],
            ]);
        }

        return [
            'id' => (int) $user['id'],
            'first_name' => self::nullableString($user['first_name'] ?? null),
            'last_name' => self::nullableString($user['last_name'] ?? null),
            'username' => self::nullableString($user['username'] ?? null),
            'language_code' => self::nullableString($user['language_code'] ?? null),
        ];
    }

    public static function displayName(array $user): string
    {
        $name = trim(implode(' ', array_filter([
            $user['first_name'] ?? null,
            $user['last_name'] ?? null,
        ])));

        if ($name !== '') {
            return $name;
        }

        if (is_string($user['username'] ?? null) && $user['username'] !== '') {
            return $user['username'];
        }

        return 'Telegram '.$user['id'];
    }

    /**
     * @return array<string, string>
     */
    private static function pairs(string $initData): array
    {
        $pairs = [];

        foreach (explode('&', $initData) as $chunk) {
            if ($chunk === '') {
                continue;
            }

            [$key, $value] = array_pad(explode('=', $chunk, 2), 2, '');
            $pairs[urldecode($key)] = urldecode($value);
        }

        return $pairs;
    }

    /**
     * @param  array<string, string>  $pairs
     */
    private static function assertValidHash(array $pairs, string $botToken): void
    {
        $hash = $pairs['hash'] ?? '';

        if (! is_string($hash) || $hash === '') {
            throw ValidationException::withMessages([
                'init_data' => ['Telegram hash is missing.'],
            ]);
        }

        unset($pairs['hash']);
        ksort($pairs);

        $payload = [];
        foreach ($pairs as $key => $value) {
            $payload[] = $key.'='.$value;
        }

        $secret = hash_hmac('sha256', $botToken, 'WebAppData', true);
        $computed = hash_hmac('sha256', implode("\n", $payload), $secret);

        if (! hash_equals($computed, $hash)) {
            throw ValidationException::withMessages([
                'init_data' => ['Telegram init data is invalid.'],
            ]);
        }
    }

    /**
     * @param  array<string, string>  $pairs
     */
    private static function assertFresh(array $pairs): void
    {
        $authDate = isset($pairs['auth_date']) ? (int) $pairs['auth_date'] : 0;
        $maxAge = 86400;

        if ($authDate <= 0 || abs(time() - $authDate) > $maxAge) {
            throw ValidationException::withMessages([
                'init_data' => ['Telegram init data is expired.'],
            ]);
        }
    }

    private static function nullableString(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $value = trim($value);

        return $value !== '' ? $value : null;
    }
}
