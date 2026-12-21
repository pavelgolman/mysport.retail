<?php

namespace App\Support;

use Illuminate\Http\Request;

class PromoHost
{
    public static function fromRequest(Request $request): ?string
    {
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
}
