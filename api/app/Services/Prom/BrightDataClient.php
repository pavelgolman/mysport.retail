<?php

namespace App\Services\Prom;

use App\Models\Settings;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class BrightDataClient
{
    private const ENDPOINT = 'https://ub.api.brightdata.com/request';

    private const TIMEOUT = 90;

    /**
     * @param  list<string>  $urls
     * @return array<string, string|null>
     */
    public function getMany(array $urls): array
    {
        $this->ensureConfigured();

        $responses = Http::pool(function (Pool $pool) use ($urls) {
            foreach ($urls as $url) {
                $this->pendingRequest($pool->as($url))->post($this->endpoint(), $this->payload($url));
            }
        });

        $pages = [];

        foreach ($urls as $url) {
            $pages[$url] = $this->pageBody($responses[$url] ?? null) ?? $this->tryGet($url);
        }

        return $pages;
    }

    public function get(string $url): string
    {
        $body = $this->tryGet($url);

        if ($body === null) {
            throw new RuntimeException("Failed to load {$url} via Bright Data.");
        }

        return $body;
    }

    public function tryGet(string $url): ?string
    {
        $this->ensureConfigured();

        try {
            $response = $this->pendingRequest()->post($this->endpoint(), $this->payload($url));
        } catch (Throwable) {
            return null;
        }

        return $this->pageBody($response);
    }

    private function pendingRequest(?PendingRequest $request = null): PendingRequest
    {
        return ($request ?? Http::withToken($this->apiKey()))
            ->asJson()
            ->withToken($this->apiKey())
            ->connectTimeout(10)
            ->timeout($this->timeout())
            ->retry(2, 400);
    }

    /**
     * @return array{zone: string, url: string, format: string, country?: string}
     */
    private function payload(string $url): array
    {
        $payload = [
            'zone' => $this->zone(),
            'url' => $url,
            'format' => 'raw',
        ];

        $country = $this->country();

        if ($country !== '') {
            $payload['country'] = $country;
        }

        return $payload;
    }

    private function pageBody(mixed $response): ?string
    {
        if (! $response instanceof Response || $response->failed()) {
            return null;
        }

        $targetStatus = $response->header('x-brd-status-code');

        if ($targetStatus !== '' && ((int) $targetStatus < 200 || (int) $targetStatus >= 300)) {
            return null;
        }

        $payload = $response->json();

        if (is_array($payload) && array_key_exists('body', $payload)) {
            $status = $payload['status_code'] ?? 200;

            if (! is_numeric($status) || (int) $status < 200 || (int) $status >= 300) {
                return null;
            }

            $body = (string) $payload['body'];

            return $body !== '' ? $body : null;
        }

        $body = $response->body();

        return $body !== '' ? $body : null;
    }

    private function ensureConfigured(): void
    {
        if ($this->apiKey() === '' || $this->zone() === '') {
            throw new RuntimeException('Bright Data API key and zone are required. Set them in settings.');
        }
    }

    private function endpoint(): string
    {
        return self::ENDPOINT;
    }

    private function apiKey(): string
    {
        return trim((string) Settings::current()->brightdata_api_key);
    }

    private function zone(): string
    {
        return trim((string) Settings::current()->brightdata_zone);
    }

    private function country(): string
    {
        return strtolower(trim((string) Settings::current()->brightdata_country));
    }

    private function timeout(): int
    {
        return self::TIMEOUT;
    }
}
