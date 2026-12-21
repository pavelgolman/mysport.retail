<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

trait HasPhotos
{
    public function registerPhotoCollections(): void
    {
        $this->addMediaCollection('photos')
            ->useDisk((string) config('filesystems.media.public', 's3-public'))
            ->acceptsMimeTypes([
                'image/jpeg',
                'image/png',
                'image/webp',
                'image/gif',
            ]);
    }

    public function mainMedia(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'main_media_id');
    }
}
