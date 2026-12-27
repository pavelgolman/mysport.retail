<?php

namespace App\Services\Ai;

use App\Models\Store;
use App\Support\StoreTelegram;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class PhotoInput
{
    /**
     * @param  array<string, mixed>  $message
     * @return list<array{file_id: string, mime: string}>
     */
    public function filesFromMessage(array $message): array
    {
        $files = [];
        $photos = $message['photo'] ?? null;

        if (is_array($photos) && $photos !== []) {
            $largest = $this->largestPhoto($photos);

            if ($largest !== null) {
                $files[] = $largest;
            }
        }

        $document = $message['document'] ?? null;

        if (is_array($document) && $this->isImageDocument($document)) {
            $fileId = $document['file_id'] ?? null;

            if (is_string($fileId) && $fileId !== '') {
                $files[] = [
                    'file_id' => $fileId,
                    'mime' => $this->mimeFromDocument($document),
                ];
            }
        }

        return $files;
    }

    /**
     * @param  list<array{file_id: string, mime?: string}>  $files
     * @return list<array{media_type: string, data: string}>
     */
    public function download(Store $store, array $files): array
    {
        $images = [];

        foreach ($files as $file) {
            $images[] = $this->downloadOne($store, $file);
        }

        return $images;
    }

    /**
     * @param  array{file_id: string, mime?: string}  $file
     * @return array{media_type: string, data: string}
     */
    private function downloadOne(Store $store, array $file): array
    {
        $token = StoreTelegram::token($store);
        $meta = Http::timeout(30)->get('https://api.telegram.org/bot'.$token.'/getFile', [
            'file_id' => $file['file_id'],
        ]);

        $path = $meta->json('result.file_path');

        if (! $meta->successful() || ! is_string($path) || $path === '') {
            throw new RuntimeException('Telegram photo file is unavailable.');
        }

        $response = Http::timeout(30)->get('https://api.telegram.org/file/bot'.$token.'/'.$path);

        if (! $response->successful() || $response->body() === '') {
            throw new RuntimeException('Telegram photo download failed.');
        }

        return [
            'media_type' => $this->mimeFromPath($path, (string) ($file['mime'] ?? '')),
            'data' => base64_encode($response->body()),
        ];
    }

    /**
     * @param  list<mixed>  $photos
     * @return array{file_id: string, mime: string}|null
     */
    private function largestPhoto(array $photos): ?array
    {
        $best = null;
        $bestArea = -1;

        foreach ($photos as $photo) {
            if (! is_array($photo)) {
                continue;
            }

            $fileId = $photo['file_id'] ?? null;

            if (! is_string($fileId) || $fileId === '') {
                continue;
            }

            $area = ((int) ($photo['width'] ?? 0)) * ((int) ($photo['height'] ?? 0));

            if ($best === null || $area >= $bestArea) {
                $best = [
                    'file_id' => $fileId,
                    'mime' => 'image/jpeg',
                ];
                $bestArea = $area;
            }
        }

        return $best;
    }

    /**
     * @param  array<string, mixed>  $document
     */
    private function isImageDocument(array $document): bool
    {
        $mime = strtolower((string) ($document['mime_type'] ?? ''));

        if (str_starts_with($mime, 'image/')) {
            return true;
        }

        $name = strtolower((string) ($document['file_name'] ?? ''));

        return preg_match('/\.(jpe?g|png|webp|gif)$/', $name) === 1;
    }

    /**
     * @param  array<string, mixed>  $document
     */
    private function mimeFromDocument(array $document): string
    {
        $mime = strtolower((string) ($document['mime_type'] ?? ''));

        if (in_array($mime, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true)) {
            return $mime;
        }

        return $this->mimeFromPath((string) ($document['file_name'] ?? ''), 'image/jpeg');
    }

    private function mimeFromPath(string $path, string $fallback): string
    {
        $extension = strtolower((string) pathinfo($path, PATHINFO_EXTENSION));

        return match ($extension) {
            'png' => 'image/png',
            'webp' => 'image/webp',
            'gif' => 'image/gif',
            'jpg', 'jpeg' => 'image/jpeg',
            default => in_array($fallback, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true)
                ? $fallback
                : 'image/jpeg',
        };
    }
}
