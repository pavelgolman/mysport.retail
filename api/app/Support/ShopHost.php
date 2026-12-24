<?php

namespace App\Support;

use Illuminate\Http\Request;

class ShopHost
{
    public static function fromRequest(Request $request): ?string
    {
        $shopHost = self::normalizeHost($request->headers->get('X-Shop-Host'));

        if ($shopHost !== null) {
            return $shopHost;
        }

        $refererHost = self::hostFromUrl($request->headers->get('Referer'));

        if ($refererHost !== null) {
            return $refererHost;
        }

        return self::hostFromUrl($request->headers->get('Origin'));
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

    private static function normalizeHost(mixed $host): ?string
    {
        if (! is_string($host) || trim($host) === '') {
            return null;
        }

        $host = strtolower(trim($host));
        $host = preg_replace('/:\d+$/', '', $host) ?? $host;

        return $host !== '' ? $host : null;
    }
}
