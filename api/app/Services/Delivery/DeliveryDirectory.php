<?php

namespace App\Services\Delivery;

use App\Enums\DeliveryMethod;
use App\Models\Store;
use App\Support\StoreDelivery;

class DeliveryDirectory
{
    public function __construct(
        private NovaPoshtaClient $novaPoshta,
        private UkrposhtaClient $ukrposhta,
        private MeestExpressClient $meest,
    ) {}

    /**
     * @return list<array{id: string, name: string}>
     */
    public function cities(Store $store, DeliveryMethod $method, string $query): array
    {
        if (! StoreDelivery::canLookup($store, $method) || mb_strlen($query) < 2) {
            return [];
        }

        $settings = $store->resolvedDeliverySettings();

        return match ($method) {
            DeliveryMethod::NovaPoshta => $this->novaPoshta->cities((string) $settings->novaposhta_api_key, $query),
            DeliveryMethod::Ukrposhta => $this->ukrposhta->cities((string) $settings->ukrposhta_bearer, $query),
            DeliveryMethod::MeestExpress => $this->meest->cities($store->id, (string) $settings->meest_login, (string) $settings->meest_password, $query),
            DeliveryMethod::Pickup => [],
        };
    }

    /**
     * @return list<array{id: string, name: string}>
     */
    public function points(Store $store, DeliveryMethod $method, string $cityRef, string $query): array
    {
        if (! StoreDelivery::canLookup($store, $method) || $cityRef === '') {
            return [];
        }

        $settings = $store->resolvedDeliverySettings();

        return match ($method) {
            DeliveryMethod::NovaPoshta => $this->novaPoshta->points((string) $settings->novaposhta_api_key, $cityRef, $query),
            DeliveryMethod::Ukrposhta => $this->ukrposhta->points((string) $settings->ukrposhta_bearer, $cityRef, $query),
            DeliveryMethod::MeestExpress => $this->meest->points($store->id, (string) $settings->meest_login, (string) $settings->meest_password, $cityRef, $query),
            DeliveryMethod::Pickup => [],
        };
    }
}
