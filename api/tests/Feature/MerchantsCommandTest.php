<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\MerchantUser;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MerchantsCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_creates_updates_and_deletes_merchants(): void
    {
        $this->artisan('merchants', [
            'action' => 'create',
            '--key' => 'dom-tkani',
            '--name' => 'Будинок Тканини',
        ])->assertSuccessful();

        $this->assertDatabaseHas('merchants', [
            'key' => 'dom-tkani',
            'name' => 'Будинок Тканини',
        ]);

        $merchant = Merchant::query()->where('key', 'dom-tkani')->firstOrFail();

        $this->artisan('merchants', ['action' => 'list'])
            ->expectsTable(['ID', 'Key', 'Name'], [
                [$merchant->id, 'dom-tkani', 'Будинок Тканини'],
            ])
            ->assertSuccessful();

        $this->artisan('merchants', [
            'action' => 'update',
            'id' => $merchant->id,
            '--key' => 'budynok-tkanyny',
            '--name' => 'Будинок Тканини Дніпро',
        ])->assertSuccessful();

        $this->assertDatabaseHas('merchants', [
            'id' => $merchant->id,
            'key' => 'budynok-tkanyny',
            'name' => 'Будинок Тканини Дніпро',
        ]);

        $this->artisan('merchants', [
            'action' => 'delete',
            'id' => $merchant->id,
            '--force' => true,
        ])->assertSuccessful();

        $this->assertDatabaseMissing('merchants', [
            'id' => $merchant->id,
        ]);
    }

    public function test_it_refuses_to_delete_merchant_with_accounts(): void
    {
        $merchantUser = MerchantUser::factory()->create();

        $this->artisan('merchants', [
            'action' => 'delete',
            'id' => $merchantUser->merchant_id,
            '--force' => true,
        ])->assertFailed();

        $this->assertDatabaseHas('merchants', [
            'id' => $merchantUser->merchant_id,
        ]);
    }
}
