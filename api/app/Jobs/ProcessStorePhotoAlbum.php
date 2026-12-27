<?php

namespace App\Jobs;

use App\Models\Store;
use App\Support\StorePhotoAlbum;
use App\Support\StoreTelegram;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Throwable;

class ProcessStorePhotoAlbum implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $storeId,
        public int $chatId,
        public string $groupId,
    ) {}

    public function handle(): void
    {
        $lock = Cache::lock(StorePhotoAlbum::key($this->storeId, $this->chatId, $this->groupId).':lock', 30);

        if (! $lock->get()) {
            self::dispatch($this->storeId, $this->chatId, $this->groupId)
                ->delay(now()->addMilliseconds(max(200, (int) config('ai.photo_album_wait_ms', 1500))));

            return;
        }

        try {
            $album = StorePhotoAlbum::pullReady($this->storeId, $this->chatId, $this->groupId);

            if ($album === null) {
                return;
            }

            $store = Store::query()->find($this->storeId);

            if (! $store instanceof Store) {
                return;
            }

            StoreTelegram::answerPhotos($store, $this->chatId, $album['files'], $album['caption']);
        } catch (Throwable $exception) {
            Log::warning('Store photo album failed.', [
                'store_id' => $this->storeId,
                'message' => $exception->getMessage(),
            ]);
        } finally {
            $lock->release();
        }
    }
}
