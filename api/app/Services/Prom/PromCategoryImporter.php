<?php

namespace App\Services\Prom;

use App\Models\Category;
use App\Models\Store;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class PromCategoryImporter
{
    private const USER_AGENT = 'Mozilla/5.0 (compatible; MySportRetailImporter/1.0)';

    /**
     * @return array{created: int, updated: int, photos: int, skipped_photos: int, total: int}
     */
    public function import(Store $store, string $source, bool $refreshPhotos = false): array
    {
        $origin = rtrim($source, '/');
        $groupUrls = $this->groupUrls($origin);
        $nodes = $this->loadNodes($origin, $groupUrls);

        usort($nodes, fn (array $left, array $right): int => $left['depth'] <=> $right['depth']);

        $created = 0;
        $updated = 0;
        $photos = 0;
        $skippedPhotos = 0;
        $ids = [];

        foreach ($nodes as $node) {
            $parentId = null;

            if ($node['parent_external_id'] !== null) {
                $parentId = $ids[$node['parent_external_id']] ?? null;

                if ($parentId === null) {
                    throw new RuntimeException("Parent category {$node['parent_external_id']} is missing for {$node['external_id']}.");
                }
            }

            $category = Category::query()->firstOrNew([
                'store_id' => $store->id,
                'external_id' => $node['external_id'],
            ]);

            $isNew = ! $category->exists;
            $category->fill([
                'store_id' => $store->id,
                'external_id' => $node['external_id'],
                'name' => $node['name'],
                'parent_id' => $parentId,
            ])->save();

            $ids[$node['external_id']] = $category->id;
            $isNew ? $created++ : $updated++;

            if ($node['image'] === null) {
                $skippedPhotos++;

                continue;
            }

            if (! $refreshPhotos && $category->getMedia('photos')->isNotEmpty()) {
                $skippedPhotos++;

                continue;
            }

            $this->storePhoto($category, $node['image'], $refreshPhotos);
            $photos++;
        }

        return [
            'created' => $created,
            'updated' => $updated,
            'photos' => $photos,
            'skipped_photos' => $skippedPhotos,
            'total' => count($nodes),
        ];
    }

    /**
     * @return list<string>
     */
    private function groupUrls(string $origin): array
    {
        $index = $this->get("{$origin}/sitemap.xml");
        preg_match_all('#<loc>(.*?)</loc>#', $index, $matches);

        $sitemaps = array_values(array_filter(
            $matches[1],
            fn (string $url): bool => str_contains($url, 'sitemap_groups-'),
        ));

        if ($sitemaps === []) {
            throw new RuntimeException('Prom group sitemap was not found.');
        }

        $urls = [];

        foreach ($sitemaps as $sitemap) {
            $xml = $this->get($sitemap);
            preg_match_all('#<loc>(.*?)</loc>#', $xml, $groupMatches);

            foreach ($groupMatches[1] as $url) {
                if (str_contains($url, '/ua/g')) {
                    $urls[] = html_entity_decode($url);
                }
            }
        }

        $urls = array_values(array_unique($urls));

        if ($urls === []) {
            throw new RuntimeException('Prom group sitemap is empty.');
        }

        return $urls;
    }

    /**
     * @param  list<string>  $groupUrls
     * @return list<array{external_id: string, parent_external_id: ?string, name: string, image: ?string, depth: int}>
     */
    private function loadNodes(string $origin, array $groupUrls): array
    {
        $nodes = [];

        foreach (array_chunk($groupUrls, 8) as $chunk) {
            $responses = Http::pool(function (Pool $pool) use ($chunk) {
                foreach ($chunk as $url) {
                    $pool->as($url)
                        ->withHeaders(['User-Agent' => self::USER_AGENT])
                        ->timeout(40)
                        ->retry(2, 400)
                        ->get($url);
                }
            });

            foreach ($chunk as $url) {
                $response = $this->resolveResponse($responses[$url] ?? null, $url);

                if ($response === null) {
                    throw new RuntimeException("Failed to load Prom category page {$url}.");
                }

                $nodes[] = $this->parseGroupPage($url, $response->body());
            }
        }

        return $nodes;
    }

    /**
     * @return array{external_id: string, parent_external_id: ?string, name: string, image: ?string, depth: int}
     */
    private function parseGroupPage(string $url, string $html): array
    {
        $externalId = $this->groupId($url);

        if ($externalId === null) {
            throw new RuntimeException("Cannot parse Prom group id from {$url}.");
        }

        $crumbs = $this->breadcrumbs($html);
        $groupCrumbs = array_values(array_filter(
            $crumbs,
            fn (array $crumb): bool => $this->groupId($crumb['id']) !== null,
        ));

        if ($groupCrumbs === []) {
            throw new RuntimeException("Prom category {$externalId} has no breadcrumb groups.");
        }

        $current = $groupCrumbs[array_key_last($groupCrumbs)];
        $parent = count($groupCrumbs) > 1 ? $groupCrumbs[count($groupCrumbs) - 2] : null;

        return [
            'external_id' => $externalId,
            'parent_external_id' => $parent ? $this->groupId($parent['id']) : null,
            'name' => $current['name'] !== '' ? $current['name'] : $this->heading($html),
            'image' => $this->image($html),
            'depth' => count($groupCrumbs),
        ];
    }

    /**
     * @return list<array{id: string, name: string}>
     */
    private function breadcrumbs(string $html): array
    {
        if (! preg_match_all('#<script type="application/ld\+json">(.*?)</script>#s', $html, $matches)) {
            return [];
        }

        foreach ($matches[1] as $json) {
            $payload = json_decode(html_entity_decode($json), true);

            if (! is_array($payload) || ($payload['@type'] ?? null) !== 'BreadcrumbList') {
                continue;
            }

            $crumbs = [];

            foreach ($payload['itemListElement'] ?? [] as $item) {
                $crumbs[] = [
                    'id' => (string) ($item['item']['@id'] ?? ''),
                    'name' => trim(html_entity_decode((string) ($item['item']['name'] ?? ''))),
                ];
            }

            return $crumbs;
        }

        return [];
    }

    private function heading(string $html): string
    {
        if (preg_match('#<h1[^>]*>(.*?)</h1>#s', $html, $match) !== 1) {
            return '';
        }

        return trim(html_entity_decode(strip_tags($match[1])));
    }

    private function image(string $html): ?string
    {
        if (preg_match('#property="og:image" content="([^"]+)"#', $html, $match) !== 1) {
            return null;
        }

        return html_entity_decode($match[1]);
    }

    private function groupId(string $url): ?string
    {
        if (preg_match('#/g(\d+)#', $url, $match) !== 1) {
            return null;
        }

        return $match[1];
    }

    private function storePhoto(Category $category, string $url, bool $refreshPhotos): void
    {
        $response = Http::withHeaders(['User-Agent' => self::USER_AGENT])
            ->timeout(40)
            ->retry(2, 400)
            ->get($url);

        if ($response->failed() || $response->body() === '') {
            throw new RuntimeException("Failed to download category photo {$url}.");
        }

        if ($refreshPhotos) {
            $category->clearMediaCollection('photos');
        }

        $extension = pathinfo(parse_url($url, PHP_URL_PATH) ?? '', PATHINFO_EXTENSION) ?: 'jpg';
        $filename = 'prom-'.$category->external_id.'.'.$extension;
        $tmp = tempnam(sys_get_temp_dir(), 'prom-cat-');

        if ($tmp === false) {
            throw new RuntimeException('Cannot create a temporary file for category photo.');
        }

        file_put_contents($tmp, $response->body());

        try {
            $media = $category->addMedia($tmp)
                ->usingFileName($filename)
                ->toMediaCollection('photos');
        } finally {
            @unlink($tmp);
        }

        $category->forceFill(['main_media_id' => $media->id])->save();
    }

    private function resolveResponse(mixed $response, string $url): ?Response
    {
        if ($response instanceof Response && $response->successful()) {
            return $response;
        }

        try {
            $retry = Http::withHeaders(['User-Agent' => self::USER_AGENT])
                ->timeout(40)
                ->retry(2, 400)
                ->get($url);
        } catch (Throwable) {
            return null;
        }

        return $retry->successful() ? $retry : null;
    }

    private function get(string $url): string
    {
        $response = Http::withHeaders(['User-Agent' => self::USER_AGENT])
            ->timeout(40)
            ->retry(2, 400)
            ->get($url);

        if ($response->failed()) {
            throw new RuntimeException("Failed to load {$url}.");
        }

        return $response->body();
    }
}
