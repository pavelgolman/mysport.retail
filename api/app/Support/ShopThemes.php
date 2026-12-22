<?php

namespace App\Support;

class ShopThemes
{
    public static function default(): string
    {
        return (string) config('shop.default_theme', 'nest');
    }

    /**
     * @return list<string>
     */
    public static function allowed(): array
    {
        $themes = config('shop.themes', [self::default()]);

        if (! is_array($themes) || $themes === []) {
            return [self::default()];
        }

        return array_values(array_map(strval(...), $themes));
    }

    public static function resolve(?string $theme): string
    {
        $theme = is_string($theme) ? strtolower(trim($theme)) : '';

        if ($theme !== '' && in_array($theme, self::allowed(), true)) {
            return $theme;
        }

        return self::default();
    }
}
