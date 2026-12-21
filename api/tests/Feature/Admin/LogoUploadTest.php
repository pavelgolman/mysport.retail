<?php

namespace Tests\Feature\Admin;

use App\Models\Admin;
use App\Models\Merchant;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class LogoUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_upload_and_replace_merchant_logo_on_public_disk(): void
    {
        Storage::fake('s3-public');

        $token = $this->adminToken();
        $merchant = Merchant::factory()->create();

        $upload = $this->withToken($token)->post("/api/admin/merchants/{$merchant->id}/logo", [
            'logo' => UploadedFile::fake()->image('logo.png'),
        ], ['Accept' => 'application/json']);

        $upload->assertCreated()
            ->assertJsonPath('logo.file_name', 'logo.png');

        $media = $merchant->fresh()->getFirstMedia('logo');
        $this->assertNotNull($media);
        $this->assertSame('s3-public', $media->disk);
        Storage::disk('s3-public')->assertExists($media->getPathRelativeToRoot());

        $replace = $this->withToken($token)->post("/api/admin/merchants/{$merchant->id}/logo", [
            'logo' => UploadedFile::fake()->image('logo-new.webp'),
        ], ['Accept' => 'application/json']);

        $replace->assertCreated()
            ->assertJsonPath('logo.file_name', 'logo-new.webp');

        $this->assertCount(1, $merchant->fresh()->getMedia('logo'));

        $this->withToken($token)
            ->deleteJson("/api/admin/merchants/{$merchant->id}/logo")
            ->assertOk()
            ->assertJsonPath('logo', null);

        $this->assertNull($merchant->fresh()->getFirstMedia('logo'));
    }

    public function test_admin_can_upload_store_logo_on_public_disk(): void
    {
        Storage::fake('s3-public');

        $token = $this->adminToken();
        $store = Store::factory()->create();

        $this->withToken($token)->post("/api/admin/stores/{$store->id}/logo", [
            'logo' => UploadedFile::fake()->image('store.jpg'),
        ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('logo.file_name', 'store.jpg');

        $media = $store->fresh()->getFirstMedia('logo');
        $this->assertSame('s3-public', $media?->disk);
        Storage::disk('s3-public')->assertExists($media->getPathRelativeToRoot());
    }

    public function test_logo_must_be_an_image(): void
    {
        Storage::fake('s3-public');

        $token = $this->adminToken();
        $merchant = Merchant::factory()->create();

        $this->withToken($token)->post("/api/admin/merchants/{$merchant->id}/logo", [
            'logo' => UploadedFile::fake()->create('notes.pdf', 20, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertUnprocessable();
    }

    private function adminToken(): string
    {
        $admin = Admin::factory()->create();

        return $this->postJson('/api/admin/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->json('access_token');
    }
}
