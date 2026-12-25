<?php

namespace App\Support;

use App\Enums\DeliveryMethod;
use App\Models\Store;
use App\Models\StoreContact;

class StoreDelivery
{
    /**
     * @return list<array{id: string, lookup: bool, address?: string, hours?: string, contacts?: list<array{id: int, address: string, hours: string, phone_display: string}>}>
     */
    public static function methods(Store $store): array
    {
        $settings = $store->resolvedDeliverySettings();
        $methods = [];

        foreach (DeliveryMethod::cases() as $method) {
            if (! (bool) $settings->{$method->storeFlag()}) {
                continue;
            }

            $item = [
                'id' => $method->value,
                'lookup' => self::canLookup($store, $method),
            ];

            if ($method === DeliveryMethod::Pickup) {
                $contacts = $store->pickupContacts();
                $item['contacts'] = $contacts;
                $item['address'] = $contacts[0]['address'] ?? '';
                $item['hours'] = $contacts[0]['hours'] ?? '';
            }

            $methods[] = $item;
        }

        return $methods;
    }

    /**
     * @return list<string>
     */
    public static function enabledIds(Store $store): array
    {
        return array_column(self::methods($store), 'id');
    }

    public static function enabled(Store $store, DeliveryMethod $method): bool
    {
        return (bool) $store->resolvedDeliverySettings()->{$method->storeFlag()};
    }

    public static function canLookup(Store $store, DeliveryMethod $method): bool
    {
        $settings = $store->resolvedDeliverySettings();

        return match ($method) {
            DeliveryMethod::NovaPoshta => filled($settings->novaposhta_api_key),
            DeliveryMethod::Ukrposhta => filled($settings->ukrposhta_bearer),
            DeliveryMethod::MeestExpress => filled($settings->meest_login) && filled($settings->meest_password),
            DeliveryMethod::Pickup => false,
        };
    }

    /**
     * @param  array<string, mixed>  $input
     * @return array{
     *     delivery_method: string|null,
     *     store_contact_id: int|null,
     *     delivery_city: string|null,
     *     delivery_city_ref: string|null,
     *     delivery_point: string|null,
     *     delivery_point_ref: string|null,
     *     delivery_address: string|null
     * }|null
     */
    public static function snapshot(Store $store, array $input): ?array
    {
        $method = DeliveryMethod::tryFrom((string) ($input['delivery_method'] ?? ''));

        if ($method === null) {
            return null;
        }

        if ($method === DeliveryMethod::Pickup) {
            $contact = self::pickupContact($store, $input['store_contact_id'] ?? null);

            return [
                'delivery_method' => $method->value,
                'store_contact_id' => $contact?->id,
                'delivery_city' => null,
                'delivery_city_ref' => null,
                'delivery_point' => null,
                'delivery_point_ref' => null,
                'delivery_address' => $contact !== null && $contact->toResolvedArray()['address'] !== ''
                    ? $contact->toResolvedArray()['address']
                    : null,
            ];
        }

        return [
            'delivery_method' => $method->value,
            'store_contact_id' => null,
            'delivery_city' => self::nullableString($input['delivery_city'] ?? null),
            'delivery_city_ref' => self::nullableString($input['delivery_city_ref'] ?? null),
            'delivery_point' => self::nullableString($input['delivery_point'] ?? null),
            'delivery_point_ref' => self::nullableString($input['delivery_point_ref'] ?? null),
            'delivery_address' => null,
        ];
    }

    public static function pickupContact(Store $store, mixed $contactId): ?StoreContact
    {
        $contacts = $store->relationLoaded('contacts')
            ? $store->contacts
            : $store->contacts()->get();

        if ($contactId === null || $contactId === '') {
            return $contacts->count() === 1 ? $contacts->first() : null;
        }

        return $contacts->firstWhere('id', (int) $contactId);
    }

    private static function nullableString(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $value = trim($value);

        return $value !== '' ? $value : null;
    }
}
