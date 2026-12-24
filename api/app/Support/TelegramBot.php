<?php

namespace App\Support;

use Illuminate\Http\Request;

class TelegramBot
{
    public static function fromRequest(Request $request): ?string
    {
        $header = self::normalize($request->headers->get('X-Telegram-Bot'));

        if ($header !== null) {
            return $header;
        }

        return self::fromUrl($request->headers->get('Referer'))
            ?? self::fromUrl($request->headers->get('Origin'));
    }

    public static function isExplicit(Request $request): bool
    {
        if (self::normalize($request->headers->get('X-Telegram-Bot')) !== null) {
            return true;
        }

        return self::isMiniAppUrl($request->headers->get('Referer'))
            || self::isMiniAppUrl($request->headers->get('Origin'));
    }

    public static function normalize(mixed $name): ?string
    {
        if (! is_string($name)) {
            return null;
        }

        $name = strtolower(trim($name));
        $name = ltrim($name, '@');

        if ($name === '' || preg_match('/^[a-z0-9_]{3,64}$/', $name) !== 1) {
            return null;
        }

        return $name;
    }

    private static function fromUrl(mixed $url): ?string
    {
        if (! self::isMiniAppUrl($url) && ! self::isLocalMiniAppUrl($url)) {
            return null;
        }

        $path = parse_url((string) $url, PHP_URL_PATH);

        if (! is_string($path) || $path === '' || $path === '/') {
            return null;
        }

        $segment = explode('/', trim($path, '/'))[0] ?? '';

        return self::normalize($segment);
    }

    private static function isMiniAppUrl(mixed $url): bool
    {
        return self::hostFromUrl($url) === strtolower((string) config('shop.mini_app_host'));
    }

    private static function isLocalMiniAppUrl(mixed $url): bool
    {
        if (! app()->environment('local')) {
            return false;
        }

        $host = self::hostFromUrl($url);

        return in_array($host, ['127.0.0.1', 'localhost', '::1'], true);
    }

    private static function hostFromUrl(mixed $url): ?string
    {
        if (! is_string($url) || trim($url) === '') {
            return null;
        }

        $host = parse_url($url, PHP_URL_HOST);

        if (! is_string($host) || $host === '') {
            return null;
        }

        return strtolower($host);
    }
}
