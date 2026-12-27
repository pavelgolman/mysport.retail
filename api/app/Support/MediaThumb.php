<?php

namespace App\Support;

use Spatie\MediaLibrary\MediaCollections\Models\Media;

class MediaThumb
{
    public const CONVERSION = 'thumb';

    public const SIZE = 100;

    public static function url(?Media $media): ?string
    {
        if (! $media instanceof Media) {
            return null;
        }

        if ($media->hasGeneratedConversion(self::CONVERSION)) {
            return $media->getUrl(self::CONVERSION);
        }

        return $media->getUrl();
    }
}
