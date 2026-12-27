<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Services\Ai\ProductKnowledge;
use App\Support\MediaThumb;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MediaThumbTest extends TestCase
{
    use RefreshDatabase;

    public function test_adding_a_photo_stores_a_100px_thumbnail(): void
    {
        Storage::fake('s3-public');

        $product = Product::factory()->create();
        $media = $product->addMedia(UploadedFile::fake()->image('linen.jpg', 400, 250))
            ->toMediaCollection('photos');

        $media->refresh();

        $this->assertTrue($media->hasGeneratedConversion(MediaThumb::CONVERSION));
        Storage::disk('s3-public')->assertExists($media->getPathRelativeToRoot(MediaThumb::CONVERSION));

        $thumb = Storage::disk('s3-public')->get($media->getPathRelativeToRoot(MediaThumb::CONVERSION));
        $this->assertIsString($thumb);
        $size = getimagesizefromstring($thumb);
        $this->assertIsArray($size);
        $this->assertSame(100, max($size[0], $size[1]));

        $product->forceFill(['main_media_id' => $media->id])->save();
        $summary = (new ProductKnowledge)->summary($product->fresh(['categories', 'stocks', 'mainMedia']));
        $this->assertSame($media->getUrl(MediaThumb::CONVERSION), $summary['image_url']);
    }

    public function test_regenerate_thumbs_creates_missing_conversions(): void
    {
        Storage::fake('s3-public');

        $category = Category::factory()->create();
        $media = $category->addMedia(UploadedFile::fake()->image('wool.jpg', 320, 180))
            ->toMediaCollection('photos');

        $media->refresh();
        Storage::disk('s3-public')->delete($media->getPathRelativeToRoot(MediaThumb::CONVERSION));
        $media->forceFill([
            'generated_conversions' => [],
        ])->save();

        $this->assertFalse($media->fresh()->hasGeneratedConversion(MediaThumb::CONVERSION));

        $this->artisan('media:regenerate-thumbs')->assertSuccessful();

        $media->refresh();
        $this->assertTrue($media->hasGeneratedConversion(MediaThumb::CONVERSION));
        Storage::disk('s3-public')->assertExists($media->getPathRelativeToRoot(MediaThumb::CONVERSION));
    }
}
