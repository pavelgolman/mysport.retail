<?php

namespace App\Services\Delivery;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class MeestExpressClient
{
    private const URL = 'https://api.meest.com/v3.0/openAPI';

    private const UKRAINE_ID = 'c35b6195-4ea3-11de-8591-001d600938f8';

    /**
     * @return list<array{id: string, name: string}>
     */
    public function cities(int $storeId, string $login, string $password, string $query): array
    {
        $rows = $this->search($storeId, $login, $password, 'citySearch', [
            'cityDescr' => $query.'%',
            'countryID' => self::UKRAINE_ID,
        ]);

        $cities = [];

        foreach ($rows as $row) {
            $id = (string) ($row['cityID'] ?? '');
            $name = $this->localized($row, 'cityDescr');
            $region = $this->localized($row, 'regionDescr');
            $label = trim($name.($region !== '' ? ', '.$region : ''));

            if ($id === '' || $label === '') {
                continue;
            }

            $cities[] = ['id' => $id, 'name' => $label];
        }

        return array_slice($cities, 0, 20);
    }

    /**
     * @return list<array{id: string, name: string}>
     */
    public function points(int $storeId, string $login, string $password, string $cityId, string $query): array
    {
        $filters = ['cityID' => $cityId];

        if ($query !== '') {
            $filters['branchDescr'] = '%'.$query.'%';
        }

        $rows = $this->search($storeId, $login, $password, 'branchSearch', $filters);
        $points = [];

        foreach ($rows as $row) {
            $id = (string) ($row['branchID'] ?? '');
            $name = $this->localized($row, 'branchDescr');
            $address = $this->localized($row, 'addressDescr');
            $label = trim($name.($address !== '' ? ', '.$address : ''));

            if ($id === '' || $label === '') {
                continue;
            }

            $points[] = ['id' => $id, 'name' => $label];
        }

        return array_slice($points, 0, 50);
    }

    /**
     * @param  array<string, string>  $filters
     * @return list<array<string, mixed>>
     */
    private function search(int $storeId, string $login, string $password, string $method, array $filters): array
    {
        $token = $this->token($storeId, $login, $password);

        if ($token === null) {
            return [];
        }

        $response = Http::acceptJson()
            ->timeout(8)
            ->withHeaders(['token' => $token])
            ->post(self::URL.'/'.$method, ['filters' => $filters]);

        if ($response->status() === 401) {
            Cache::forget($this->cacheKey($storeId));
            $token = $this->token($storeId, $login, $password);

            if ($token === null) {
                return [];
            }

            $response = Http::acceptJson()
                ->timeout(8)
                ->withHeaders(['token' => $token])
                ->post(self::URL.'/'.$method, ['filters' => $filters]);
        }

        if (! $response->successful() || $response->json('status') !== 'OK') {
            return [];
        }

        $result = $response->json('result');

        if (! is_array($result)) {
            return [];
        }

        return array_values(array_filter($result, 'is_array'));
    }

    private function token(int $storeId, string $login, string $password): ?string
    {
        $cached = Cache::get($this->cacheKey($storeId));

        if (is_string($cached) && $cached !== '') {
            return $cached;
        }

        $response = Http::acceptJson()
            ->timeout(8)
            ->post(self::URL.'/auth', [
                'username' => $login,
                'password' => $password,
            ]);

        $token = $response->json('result.token');

        if (! $response->successful() || ! is_string($token) || $token === '') {
            return null;
        }

        Cache::put($this->cacheKey($storeId), $token, now()->addHours(20));

        return $token;
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private function localized(array $row, string $prefix): string
    {
        foreach ([$prefix.'UA', $prefix.'Ua', $prefix, $prefix.'RU'] as $key) {
            $value = $row[$key] ?? null;
            if (is_string($value) && trim($value) !== '') {
                return trim($value);
            }

            if (is_array($value)) {
                foreach (['ua', 'uk', 'UA', 'descrUA'] as $locale) {
                    if (isset($value[$locale]) && is_string($value[$locale]) && trim($value[$locale]) !== '') {
                        return trim($value[$locale]);
                    }
                }
            }
        }

        return '';
    }

    private function cacheKey(int $storeId): string
    {
        return 'meest.token.'.$storeId;
    }
}
