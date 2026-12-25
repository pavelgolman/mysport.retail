<?php

namespace App\Services\Delivery;

use Illuminate\Support\Facades\Http;

class NovaPoshtaClient
{
    private const URL = 'https://api.novaposhta.ua/v2.0/json/';

    /**
     * @return list<array{id: string, name: string}>
     */
    public function cities(string $apiKey, string $query): array
    {
        $data = $this->call($apiKey, 'AddressGeneral', 'searchSettlements', [
            'CityName' => $query,
            'Limit' => '20',
            'Page' => '1',
        ]);

        $addresses = $data[0]['Addresses'] ?? [];

        if (! is_array($addresses)) {
            return [];
        }

        $cities = [];

        foreach ($addresses as $row) {
            if (! is_array($row)) {
                continue;
            }

            $id = (string) ($row['DeliveryCity'] ?? $row['Ref'] ?? '');
            $name = (string) ($row['Present'] ?? $row['MainDescription'] ?? '');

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
    public function points(string $apiKey, string $cityRef, string $query): array
    {
        $properties = [
            'CityRef' => $cityRef,
            'Limit' => '50',
            'Page' => '1',
        ];

        if ($query !== '') {
            $properties['FindByString'] = $query;
        }

        $rows = $this->call($apiKey, 'AddressGeneral', 'getWarehouses', $properties);
        $points = [];

        foreach ($rows as $row) {
            if (! is_array($row)) {
                continue;
            }

            $id = (string) ($row['Ref'] ?? '');
            $name = (string) ($row['Description'] ?? $row['DescriptionUa'] ?? '');

            if ($id === '' || $name === '') {
                continue;
            }

            $points[] = ['id' => $id, 'name' => $name];
        }

        return $points;
    }

    /**
     * @param  array<string, string>  $properties
     * @return list<mixed>
     */
    private function call(string $apiKey, string $model, string $method, array $properties): array
    {
        $response = Http::acceptJson()
            ->timeout(8)
            ->post(self::URL, [
                'apiKey' => $apiKey,
                'modelName' => $model,
                'calledMethod' => $method,
                'methodProperties' => $properties,
            ]);

        if (! $response->successful() || $response->json('success') !== true) {
            return [];
        }

        $data = $response->json('data');

        return is_array($data) ? array_values($data) : [];
    }
}
