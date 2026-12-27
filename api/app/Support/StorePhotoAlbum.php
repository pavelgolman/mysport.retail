<?php

namespace App\Support;

use App\Jobs\ProcessStorePhotoAlbum;
use Illuminate\Support\Facades\Cache;

class StorePhotoAlbum
{
    /**
     * @param  list<array{file_id: string, mime: string}>  $files
     */
    public static function remember(int $storeId, int $chatId, string $groupId, array $files, string $caption): bool
    {
        if (Cache::get(self::doneKey($storeId, $chatId, $groupId)) === true) {
            return false;
        }

        $key = self::key($storeId, $chatId, $groupId);
        $album = Cache::get($key, [
            'files' => [],
            'caption' => '',
            'updated_at' => 0,
        ]);

        if (! is_array($album)) {
            $album = [
                'files' => [],
                'caption' => '',
                'updated_at' => 0,
            ];
        }

        $existing = is_array($album['files'] ?? null) ? $album['files'] : [];

        foreach ($files as $file) {
            $existing[] = $file;
        }

        $album['files'] = $existing;

        if ($caption !== '') {
            $album['caption'] = $caption;
        }

        $album['updated_at'] = (int) floor(microtime(true) * 1000);

        Cache::put($key, $album, 60);

        $wait = max(0, (int) config('ai.photo_album_wait_ms', 1500));

        ProcessStorePhotoAlbum::dispatch($storeId, $chatId, $groupId)
            ->delay(now()->addMilliseconds($wait));

        return true;
    }

    /**
     * @return array{files: list<array{file_id: string, mime: string}>, caption: string, updated_at: int}|null
     */
    public static function pullReady(int $storeId, int $chatId, string $groupId): ?array
    {
        $doneKey = self::doneKey($storeId, $chatId, $groupId);

        if (Cache::get($doneKey) === true) {
            return null;
        }

        $key = self::key($storeId, $chatId, $groupId);
        $album = Cache::get($key);

        if (! is_array($album)) {
            return null;
        }

        $wait = max(0, (int) config('ai.photo_album_wait_ms', 1500));
        $updatedAt = (int) ($album['updated_at'] ?? 0);
        $age = ((int) floor(microtime(true) * 1000)) - $updatedAt;

        if ($wait > 0 && $age < $wait) {
            ProcessStorePhotoAlbum::dispatch($storeId, $chatId, $groupId)
                ->delay(now()->addMilliseconds($wait - $age));

            return null;
        }

        Cache::put($doneKey, true, 60);
        Cache::forget($key);

        $files = [];

        foreach ($album['files'] ?? [] as $file) {
            if (! is_array($file) || ! is_string($file['file_id'] ?? null) || $file['file_id'] === '') {
                continue;
            }

            $files[] = [
                'file_id' => $file['file_id'],
                'mime' => is_string($file['mime'] ?? null) ? $file['mime'] : 'image/jpeg',
            ];
        }

        return [
            'files' => $files,
            'caption' => is_string($album['caption'] ?? null) ? $album['caption'] : '',
            'updated_at' => $updatedAt,
        ];
    }

    public static function key(int $storeId, int $chatId, string $groupId): string
    {
        return 'store-photo-album:'.$storeId.':'.$chatId.':'.$groupId;
    }

    public static function doneKey(int $storeId, int $chatId, string $groupId): string
    {
        return self::key($storeId, $chatId, $groupId).':done';
    }
}
