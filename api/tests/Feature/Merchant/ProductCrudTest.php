<?php

namespace Tests\Feature\Merchant;

use App\Models\Category;
use App\Models\Merchant;
use App\Models\MerchantUser;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProductCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_merchant_can_crud_store_products_with_categories_and_s3_photos(): void
    {
        Storage::fake('s3-public');

        [$token, $store] = $this->merchantStore();
        $shoes = Category::factory()->create(['store_id' => $store->id, 'name' => 'Shoes']);
        $sale = Category::factory()->create(['store_id' => $store->id, 'name' => 'Sale']);

        $create = $this->withToken($token)->postJson("/api/merchant/stores/{$store->id}/products", [
            'name' => 'Runner',
            'description' => 'Daily trainer',
            'is_active' => true,
            'category_ids' => [$shoes->id, $sale->id],
        ]);

        $create->assertCreated()
            ->assertJsonPath('name', 'Runner')
            ->assertJsonPath('description', 'Daily trainer')
            ->assertJsonPath('is_active', true)
            ->assertJsonPath('category_ids', [$shoes->id, $sale->id]);

        $id = $create->json('id');

        $upload = $this->withToken($token)->post("/api/merchant/stores/{$store->id}/products/{$id}/photos", [
            'photo' => UploadedFile::fake()->image('main.jpg'),
        ], ['Accept' => 'application/json']);

        $upload->assertCreated();
        $photoId = $upload->json('photos.0.id');
        $this->assertNotEmpty($upload->json('photos.0.thumb_url'));
        $this->assertNotSame($upload->json('photos.0.url'), $upload->json('photos.0.thumb_url'));

        $this->withToken($token)
            ->putJson("/api/merchant/stores/{$store->id}/products/{$id}", [
                'name' => 'Runner Pro',
                'description' => 'Updated',
                'is_active' => false,
                'category_ids' => [$sale->id],
                'main_media_id' => $photoId,
            ])
            ->assertOk()
            ->assertJsonPath('name', 'Runner Pro')
            ->assertJsonPath('is_active', false)
            ->assertJsonPath('category_ids', [$sale->id])
            ->assertJsonPath('main_media_id', $photoId);

        $product = Product::query()->findOrFail($id);
        $this->assertSame('s3-public', $product->getFirstMedia('photos')?->disk);

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$store->id}/products?q=Runner")
            ->assertOk()
            ->assertJsonPath('total', 1);

        $this->withToken($token)
            ->deleteJson("/api/merchant/stores/{$store->id}/products/{$id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('products', ['id' => $id]);
    }

    public function test_product_categories_must_belong_to_the_same_store(): void
    {
        [$token, $store] = $this->merchantStore();
        $foreign = Category::factory()->create();

        $this->withToken($token)
            ->postJson("/api/merchant/stores/{$store->id}/products", [
                'name' => 'Invalid',
                'category_ids' => [$foreign->id],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['category_ids.0']);
    }

    public function test_merchant_cannot_open_product_from_another_store(): void
    {
        [$token, $store] = $this->merchantStore();
        $otherStore = Store::factory()->create(['merchant_id' => $store->merchant_id]);
        $product = Product::factory()->create(['store_id' => $otherStore->id]);

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$store->id}/products/{$product->id}")
            ->assertNotFound();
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
