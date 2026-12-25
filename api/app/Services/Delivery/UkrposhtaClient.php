<?php

namespace App\Services\Delivery;

use Illuminate\Support\Facades\Http;

class UkrposhtaClient
{
    private const URL = 'https://www.ukrposhta.ua/address-classifier-ws';

    /**
     * @return list<array{id: string, name: string}>
     */
    public function cities(string $bearer, string $query): array
    {
        $rows = $this->entries($this->get($bearer, '/get_city_by_name', [
            'city_name' => $query,
            'lang' => 'UA',
            'fuzzy' => '1',
        ]));

        $cities = [];

        foreach ($rows as $row) {
            $id = (string) ($row['CITY_ID'] ?? '');
            $name = trim(implode(', ', array_filter([
                trim(($row['CITYTYPE_NAME'] ?? '').' '.($row['CITY_NAME'] ?? '')),
                (string) ($row['DISTRICT_NAME'] ?? ''),
                (string) ($row['REGION_NAME'] ?? ''),
            ])));

            if ($id === '' || $name === '') {
                continue;
            }

            $cities[] = ['id' => $id, 'name' => $name];
        }

        return $cities;
    }

    /**
     * @return list<array{id: string, name: string}>
     */
    public function points(string $bearer, string $cityId, string $query): array
    {
        $rows = $this->entries($this->get($bearer, '/get_postoffices_by_city_id', [
            'city_id' => $cityId,
        ]));

        $points = [];
        $needle = mb_strtolower($query);

        foreach ($rows as $row) {
            $id = (string) ($row['POSTCODE'] ?? $row['ID'] ?? '');
            $name = trim(implode(', ', array_filter([
                (string) ($row['POSTCODE'] ?? ''),
                (string) ($row['PO_LONG'] ?? $row['ADDRESS'] ?? ''),
            ])));

            if ($id === '' || $name === '') {
                continue;
            }

            if ($needle !== '' && ! str_contains(mb_strtolower($name), $needle)) {
                continue;
            }

            $points[] = ['id' => $id, 'name' => $name];
        }

        return array_slice($points, 0, 50);
    }

    /**
     * @param  array<string, string>  $query
     * @return array<string, mixed>
     */
    private function get(string $bearer, string $path, array $query): array
    {
        $response = Http::withToken($bearer)
            ->acceptJson()
            ->timeout(8)
            ->get(self::URL.$path, $query);

        if (! $response->successful()) {
            return [];
        }

        $payload = $response->json();

        return is_array($payload) ? $payload : [];
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return list<array<string, mixed>>
     */
    private function entries(array $payload): array
    {
        $entry = $payload['Entries']['Entry'] ?? $payload['Entry'] ?? [];

        if ($entry === [] || $entry === null) {
            return [];
        }

        if (isset($entry['CITY_ID']) || isset($entry['POSTCODE']) || isset($entry['ID'])) {
            return [$entry];
        }

        if (! is_array($entry)) {
            return [];
        }

        return array_values(array_filter($entry, 'is_array'));
    }
}
