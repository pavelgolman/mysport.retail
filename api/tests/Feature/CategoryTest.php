<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\MediaLibrary\MediaCollections\Exceptions\FileUnacceptableForCollection;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_store_has_many_categories(): void
    {
        $store = Store::factory()->create();
        $other = Store::factory()->create();

        $first = Category::factory()->create([
            'store_id' => $store->id,
            'name' => 'Shoes',
        ]);
        $second = Category::factory()->create([
            'store_id' => $store->id,
            'name' => 'Apparel',
        ]);
        Category::factory()->create([
            'store_id' => $other->id,
            'name' => 'Other',
        ]);

        $this->assertTrue($first->store->is($store));
        $this->assertEqualsCanonicalizing(
            [$first->id, $second->id],
            $store->categories()->pluck('id')->all(),
        );
    }

    public function test_category_can_have_parent_and_children(): void
    {
        $parent = Category::factory()->create(['name' => 'Shoes']);
        $child = Category::factory()->childOf($parent)->create(['name' => 'Running']);

        $this->assertTrue($child->parent->is($parent));
        $this->assertSame($parent->store_id, $child->store_id);
        $this->assertEqualsCanonicalizing(
            [$child->id],
            $parent->children()->pluck('id')->all(),
        );
    }

    public function test_category_stores_multiple_photos_on_s3(): void
    {
        Storage::fake('s3-public');

        $category = Category::factory()->create();

        $category->addMedia(UploadedFile::fake()->image('front.jpg'))
            ->toMediaCollection('photos');
        $category->addMedia(UploadedFile::fake()->image('side.png'))
            ->toMediaCollection('photos');

        $photos = $category->getMedia('photos');

        $this->assertCount(2, $photos);
        $this->assertSame(['s3-public', 's3-public'], $photos->pluck('disk')->all());

        foreach ($photos as $photo) {
            Storage::disk('s3-public')->assertExists($photo->getPathRelativeToRoot());
        }
    }

    public function test_category_rejects_non_image_photo(): void
    {
        Storage::fake('s3-public');

        $category = Category::factory()->create();

        $this->expectException(FileUnacceptableForCollection::class);

        $category->addMedia(UploadedFile::fake()->create('notes.pdf', 20, 'application/pdf'))
            ->toMediaCollection('photos');
    }
}
