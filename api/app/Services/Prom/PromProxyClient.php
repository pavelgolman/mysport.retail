<?php

namespace App\Services\Prom;

use App\Models\Settings;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class PromProxyClient
{
    private const USER_AGENT = 'Mozilla/5.0 (compatible; MySportRetailImporter/1.0)';

    private const TIMEOUT = 40;

    /**
     * @param  list<string>  $urls
     * @return array<string, string|null>
     */
    public function getMany(array $urls): array
    {
        $this->ensureConfigured();

        $responses = Http::pool(function (Pool $pool) use ($urls) {
            foreach ($urls as $url) {
                $this->pendingRequest($pool->as($url))->get($url);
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
            throw new RuntimeException("Failed to load {$url} via proxy.");
        }

        return $body;
    }

    public function tryGet(string $url): ?string
    {
        $this->ensureConfigured();

        try {
            $response = $this->pendingRequest()->get($url);
        } catch (Throwable) {
            return null;
        }

        return $this->pageBody($response);
    }

    private function pendingRequest(?PendingRequest $request = null): PendingRequest
    {
        return ($request ?? Http::withHeaders(['User-Agent' => self::USER_AGENT]))
            ->withHeaders(['User-Agent' => self::USER_AGENT])
            ->withOptions(['proxy' => $this->proxyUrl()])
            ->connectTimeout(10)
            ->timeout(self::TIMEOUT)
            ->retry(2, 400);
    }

    private function pageBody(mixed $response): ?string
    {
        if (! $response instanceof Response || $response->failed()) {
            return null;
        }

        $body = $response->body();

        return $body !== '' ? $body : null;
    }

    private function ensureConfigured(): void
    {
        if ($this->proxyUrl() === '') {
            throw new RuntimeException('Proxy URL is required. Set it in settings.');
        }
    }

    private function proxyUrl(): string
    {
        return trim((string) Settings::current()->proxy_url);
    }
}
