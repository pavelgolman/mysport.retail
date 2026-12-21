<?php

namespace App\Models\Concerns;

trait HasLogo
{
    public function registerLogoCollection(): void
    {
        $this->addMediaCollection('logo')
            ->useDisk((string) config('filesystems.media.public', 's3-public'))
            ->singleFile()
            ->acceptsMimeTypes([
                'image/jpeg',
                'image/png',
                'image/webp',
                'image/gif',
            ]);
    }
}
