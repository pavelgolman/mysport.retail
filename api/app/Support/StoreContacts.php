<?php

namespace App\Support;

class StoreContacts
{
    /**
     * @return array{
     *     phone_display: string,
     *     phone_tel: string,
     *     email: string,
     *     address: string,
     *     hours: string,
     *     maps_url: string,
     *     maps_embed: string
     * }
     */
    public static function defaults(): array
    {
        return [
            'phone_display' => '',
            'phone_tel' => '',
            'email' => '',
            'address' => '',
            'hours' => '',
            'maps_url' => '',
            'maps_embed' => '',
        ];
    }

    /**
     * @param  array<string, mixed>|null  $contacts
     * @return array<string, string>
     */
    public static function merge(?array $contacts): array
    {
        $merged = self::defaults();

        foreach ($merged as $key => $default) {
            if (! array_key_exists($key, $contacts ?? [])) {
                continue;
            }

            $value = $contacts[$key];
            $merged[$key] = is_scalar($value) ? trim((string) $value) : $default;
        }

        return $merged;
    }

    /**
     * @param  array<string, mixed>  $content
     * @return array<string, string>
     */
    public static function fromPromoContent(array $content): array
    {
        $phone = is_array($content['phone'] ?? null) ? $content['phone'] : [];
        $contacts = is_array($content['contacts'] ?? null) ? $content['contacts'] : [];
        $footer = is_array($content['footer'] ?? null) ? $content['footer'] : [];

        return self::merge([
            'phone_display' => $phone['display'] ?? '',
            'phone_tel' => $phone['tel'] ?? '',
            'address' => $contacts['address'] ?? ($footer['address'] ?? ''),
            'hours' => $contacts['hours'] ?? '',
            'maps_url' => $contacts['maps_url'] ?? '',
            'maps_embed' => $contacts['maps_embed'] ?? '',
        ]);
    }

    /**
     * Overlay store contact data onto promo texts so both UIs share one source.
     *
     * @param  array<string, mixed>  $content
     * @param  array<string, mixed>|null  $contacts
     * @return array<string, mixed>
     */
    public static function applyToPromoContent(array $content, ?array $contacts): array
    {
        $merged = self::merge($contacts);

        $content['phone'] = is_array($content['phone'] ?? null) ? $content['phone'] : [];
        $content['contacts'] = is_array($content['contacts'] ?? null) ? $content['contacts'] : [];
        $content['footer'] = is_array($content['footer'] ?? null) ? $content['footer'] : [];

        $content['phone']['display'] = $merged['phone_display'];
        $content['phone']['tel'] = $merged['phone_tel'];
        $content['contacts']['address'] = $merged['address'];
        $content['contacts']['hours'] = $merged['hours'];
        $content['contacts']['maps_url'] = $merged['maps_url'];
        $content['contacts']['maps_embed'] = $merged['maps_embed'];
        $content['footer']['address'] = self::footerAddress($merged['address']);

        return $content;
    }

    public static function footerAddress(string $address): string
    {
        $line = trim(strtok($address, "\n") ?: '');

        return $line !== '' ? $line : $address;
    }
}
