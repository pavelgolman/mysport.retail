<?php

namespace Tests\Feature\Merchant;

use App\Models\Admin;
use App\Models\Merchant;
use App\Models\MerchantUser;
use App\Models\Store;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class WarehouseCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_merchant_can_crud_store_warehouses_with_public_logo(): void
    {
        Storage::fake('s3-public');

        [$token, $store] = $this->merchantStore();

        $create = $this->withToken($token)->postJson("/api/merchant/stores/{$store->id}/warehouses", [
            'name' => 'Main Warehouse',
            'address' => 'Kyiv, Khreshchatyk 1',
        ]);

        $create->assertCreated()
            ->assertJsonPath('name', 'Main Warehouse')
            ->assertJsonPath('address', 'Kyiv, Khreshchatyk 1')
            ->assertJsonPath('store_id', $store->id);

        $id = $create->json('id');

        $upload = $this->withToken($token)->post("/api/merchant/stores/{$store->id}/warehouses/{$id}/logo", [
            'logo' => UploadedFile::fake()->image('warehouse.png'),
        ], ['Accept' => 'application/json']);

        $upload->assertCreated()
            ->assertJsonPath('logo.file_name', 'warehouse.png');

        $warehouse = Warehouse::query()->findOrFail($id);
        $media = $warehouse->getFirstMedia('logo');
        $this->assertSame('s3-public', $media?->disk);
        Storage::disk('s3-public')->assertExists($media->getPathRelativeToRoot());

        $this->withToken($token)
            ->putJson("/api/merchant/stores/{$store->id}/warehouses/{$id}", [
                'name' => 'Outlet Warehouse',
                'address' => 'Lviv, Rynok 2',
            ])
            ->assertOk()
            ->assertJsonPath('name', 'Outlet Warehouse')
            ->assertJsonPath('address', 'Lviv, Rynok 2');

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$store->id}/warehouses?q=Outlet")
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.id', $id);

        $this->withToken($token)
            ->deleteJson("/api/merchant/stores/{$store->id}/warehouses/{$id}/logo")
            ->assertOk()
            ->assertJsonPath('logo', null);

        $this->withToken($token)
            ->deleteJson("/api/merchant/stores/{$store->id}/warehouses/{$id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('warehouses', ['id' => $id]);
    }

    public function test_merchant_cannot_manage_another_store_warehouse(): void
    {
        [$token, $store] = $this->merchantStore();
        $otherStore = Store::factory()->create(['merchant_id' => $store->merchant_id]);
        $warehouse = Warehouse::factory()->create(['store_id' => $otherStore->id]);

        $this->withToken($token)
            ->getJson("/api/merchant/stores/{$store->id}/warehouses/{$warehouse->id}")
            ->assertNotFound();
    }

    public function test_store_with_warehouses_cannot_be_deleted_by_admin(): void
    {
        $store = Store::factory()->create();
        Warehouse::factory()->create(['store_id' => $store->id]);

        $admin = Admin::factory()->create();
        $token = $this->postJson('/api/admin/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->json('access_token');

        $this->withToken($token)
            ->deleteJson("/api/admin/stores/{$store->id}")
            ->assertUnprocessable();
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
