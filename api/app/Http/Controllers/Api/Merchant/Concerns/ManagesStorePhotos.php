<?php

namespace App\Http\Controllers\Api\Merchant\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

trait ManagesStorePhotos
{
    /**
     * @param  Model&HasMedia  $model
     */
    protected function addPhoto(Model $model, UploadedFile $file): Media
    {
        $media = $model->addMedia($file)->toMediaCollection('photos');

        if ($model->main_media_id === null) {
            $model->forceFill(['main_media_id' => $media->id])->save();
        }

        return $media;
    }

    /**
     * @param  Model&HasMedia  $model
     */
    protected function deletePhoto(Model $model, int $photoId): void
    {
        $media = $model->media()
            ->where('collection_name', 'photos')
            ->whereKey($photoId)
            ->firstOrFail();

        $wasMain = (int) $model->main_media_id === (int) $media->id;
        $media->delete();

        if ($wasMain) {
            $next = $model->getMedia('photos')->first();
            $model->forceFill(['main_media_id' => $next?->id])->save();
        }
    }
}
