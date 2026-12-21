<?php

namespace Tests\Feature\Merchant;

use App\Models\Category;
use App\Models\Merchant;
use App\Models\MerchantUser;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CategoryCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_merchant_can_crud_store_categories_with_s3_photos(): void
    {
        Storage::fake('s3-public');

        [$token, $store] = $this->merchantStore();

        $create = $this->withToken($token)->postJson("/api/merchant/stores/{$store->id}/categories", [
            'name' => 'Shoes',
        ]);

        $create->assertCreated()
            ->assertJsonPath('name', 'Shoes')
            ->assertJsonPath('store_id', $store->id);

        $id = $create->json('id');

        $upload = $this->withToken($token)->post("/api/merchant/stores/{$store->id}/categories/{$id}/photos", [
            'photo' => UploadedFile::fake()->image('front.jpg'),
        ], ['Accept' => 'application/json']);

        $upload->assertCreated()
            ->assertJsonPath('photos.0.file_name', 'front.jpg');

        $photoId = $upload->json('photos.0.id');
        $this->assertSame($photoId, $upload->json('main_media_id'));

        $second = $this->withToken($token)->post("/api/merchant/stores/{$store->id}/categories/{$id}/photos", [
            'photo' => UploadedFile::fake()->image('side.png'),
        ], ['Accept' => 'application/json']);

        $second->assertCreated();
        $secondPhotoId = collect($second->json('photos'))->firstWhere('file_name', 'side.png')['id'];

        $this->withToken($token)
            ->putJson("/api/merchant/stores/{$store->id}/categories/{$id}", [
                'name' => 'Running shoes',
                'main_media_id' => $secondPhotoId,
            ])
            ->assertOk()
            ->assertJsonPath('name', 'Running shoes')
            ->assertJsonPath('main_media_id', $secondPhotoId);

        $category = Category::query()->findOrFail($id);
        foreach ($category->getMedia('photos') as $photo) {
            $this->assertSame('s3-public', $photo->disk);
            Storage::disk('s3-public')->assertExists($photo->getPathRelativeToRoot());
        }

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$store->id}/categories")
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $id);

        $this->withToken($token)
            ->deleteJson("/api/merchant/stores/{$store->id}/categories/{$id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('categories', ['id' => $id]);
    }

    public function test_merchant_cannot_manage_another_merchants_store_categories(): void
    {
        [$token] = $this->merchantStore();
        $foreign = Store::factory()->create();
        $category = Category::factory()->create(['store_id' => $foreign->id]);

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$foreign->id}/categories")
            ->assertNotFound();

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$foreign->id}/categories/{$category->id}")
            ->assertNotFound();
    }

    public function test_main_image_must_belong_to_category_photos(): void
    {
        Storage::fake('s3-public');

        [$token, $store] = $this->merchantStore();
        $category = Category::factory()->create(['store_id' => $store->id]);
        $other = Category::factory()->create(['store_id' => $store->id]);
        $foreignPhoto = $other->addMedia(UploadedFile::fake()->image('other.jpg'))
            ->toMediaCollection('photos');

        $this->withToken($token)
            ->putJson("/api/merchant/stores/{$store->id}/categories/{$category->id}", [
                'name' => $category->name,
                'main_media_id' => $foreignPhoto->id,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['main_media_id']);
    }

    /**
     * @return array{0: string, 1: Store}
     */
    private function merchantStore(): array
    {
        $merchant = Merchant::factory()->create();
        $user = MerchantUser::factory()->create(['merchant_id' => $merchant->id]);
        $store = Store::factory()->create(['merchant_id' => $merchant->id]);

        $token = $this->postJson('/api/merchant/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->json('access_token');

        return [$token, $store];
    }
}
